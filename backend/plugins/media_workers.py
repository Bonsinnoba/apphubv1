import os
import subprocess
import tempfile
from io import BytesIO
from PIL import Image

MEDIA_TYPE_MAP = {
    "jpeg": "image/jpeg",
    "jpg": "image/jpeg",
    "png": "image/png",
    "webp": "image/webp",
    "tiff": "image/tiff",
    "bmp": "image/bmp",
    "ico": "image/x-icon",
}

# Global cache for rembg sessions to avoid initialization hangs
SESSION_CACHE = {}

def get_image_format(source_bytes, requested_format=None, force_alpha=False):
    """Helper to detect or enforce image format and media type."""
    try:
        with Image.open(BytesIO(source_bytes)) as img:
            orig_format = img.format.lower() if img.format else "png"
    except Exception:
        orig_format = "png"
    
    target_format = (requested_format or orig_format).lower()
    if target_format == "jpg": target_format = "jpeg"
    
    # If alpha is required but format doesn't support it, fallback to PNG
    if force_alpha and target_format in {"jpeg", "bmp", "tiff"}:
        target_format = "png"
        
    return target_format, MEDIA_TYPE_MAP.get(target_format, "image/png")

def video_to_gif_worker(source_bytes, fps, max_width):
    """Worker for HIFI GIF conversion (Two-Pass)."""
    import imageio_ffmpeg
    
    # Ensure inputs are valid
    try:
        fps = int(fps)
        max_width = int(max_width)
    except (ValueError, TypeError):
        fps, max_width = 10, 480

    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as source_file:
        source_path = source_file.name
        source_file.write(source_bytes)

    with tempfile.NamedTemporaryFile(delete=False, suffix=".gif") as target_file:
        target_path = target_file.name

    try:
        ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
        palette_path = target_path + ".palette.png"
        
        # Use a timeout and redirect output to avoid pipe deadlocks on Windows
        # We use -nostats -loglevel error to minimize output
        common_args = [ffmpeg_path, "-y", "-nostats", "-loglevel", "error"]
        
        # Pass 1: Palette
        subprocess.run(common_args + [
            "-i", source_path,
            "-vf", f"fps={fps},scale={max_width}:-2:flags=lanczos,palettegen",
            palette_path
        ], check=True, capture_output=False, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, timeout=60)
        
        # Pass 2: Encode
        subprocess.run(common_args + [
            "-i", source_path, "-i", palette_path,
            "-filter_complex", f"fps={fps},scale={max_width}:-2:flags=lanczos[x];[x][1:v]paletteuse",
            target_path
        ], check=True, capture_output=False, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, timeout=120)

        with open(target_path, "rb") as f:
            payload = f.read()
        
        if os.path.exists(palette_path):
            os.remove(palette_path)
        return payload, "hifi.gif", "image/gif"
    except subprocess.CalledProcessError as e:
        err_msg = e.stderr.decode() if e.stderr else "Unknown FFmpeg error"
        print(f"FFmpeg failed: {err_msg}")
        raise RuntimeError(f"FFmpeg conversion failed: {err_msg}")
    except subprocess.TimeoutExpired:
        raise RuntimeError("FFmpeg conversion timed out")
    finally:
        for p in (source_path, target_path):
            if os.path.exists(p): os.remove(p)
        if 'palette_path' in locals() and os.path.exists(palette_path):
            os.remove(palette_path)

def background_remove_worker(source_bytes, output_format=None, model="u2net", alpha_matting=False):
    """Worker for Professional BG Removal with Vision Pro modes."""
    from rembg import remove, new_session
    
    # 1. Access/Create Session from Global Cache
    global SESSION_CACHE
    if model not in SESSION_CACHE:
        # Check if model exists locally to avoid hang on download
        model_path = os.path.expanduser(f"~/.u2net/{model}.onnx")
        if not os.path.exists(model_path):
            # Try a quick connectivity check to HuggingFace
            import requests
            try:
                requests.get("https://huggingface.co", timeout=2)
            except Exception:
                raise RuntimeError(
                    f"AI Model '{model}' not found locally and network is restricted. "
                    "Please download the model manually and place it in ~/.u2net/"
                )
        
        try:
            # Force CPU provider to avoid hangs on Windows DirectML/CUDA
            # DirectML is often unstable in containerized/local environments
            SESSION_CACHE[model] = new_session(model, providers=['CPUExecutionProvider'])
        except Exception as e:
            print(f"Failed to initialize BG model {model}: {e}")
            # Fallback to u2netp if u2net fails
            if model != "u2netp":
                return background_remove_worker(source_bytes, output_format, "u2netp", alpha_matting)
            raise RuntimeError(f"Neural engine failure: {e}")
            
    session = SESSION_CACHE[model]
    target_format, media_type = get_image_format(source_bytes, output_format, force_alpha=True)
    
    # 2. Process BG removal
    try:
        processed_bytes = remove(
            source_bytes,
            session=session,
            alpha_matting=alpha_matting,
        )
    except Exception as e:
        raise RuntimeError(f"Subject isolation failed: {e}")
    
    # If format conversion is needed from the raw rembg output
    if target_format != "png":
        with Image.open(BytesIO(processed_bytes)) as img:
            output = BytesIO()
            img.save(output, format=target_format.upper())
            processed_bytes = output.getvalue()

    return processed_bytes, f"no-background.{target_format}", media_type

def image_upscale_worker(source_bytes, scale, denoise=True, sharpen=False, brightness=1.0, output_format=None):
    """Worker for Professional Vision Pro Upscaling."""
    from PIL import ImageFilter, ImageEnhance
    target_format, media_type = get_image_format(source_bytes, output_format)
    try:
        img = Image.open(BytesIO(source_bytes))
    except Exception:
        raise ValueError("Invalid image file")

    new_width = int(img.width * scale)
    new_height = int(img.height * scale)
    
    # Base high-quality upscale
    upscaled = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
    
    # Optional Denoising (Smoothness)
    if denoise:
        upscaled = upscaled.filter(ImageFilter.SMOOTH_MORE)
        
    # Optional Sharpening (Detail recovery)
    if sharpen:
        # Simple sharpen filter
        upscaled = upscaled.filter(ImageFilter.SHARPEN)
        # Advanced sharpness enhancement if high scale
        if scale >= 2:
            enhancer = ImageEnhance.Sharpness(upscaled)
            upscaled = enhancer.enhance(1.5)

    # Optional Brightness correction
    if brightness != 1.0:
        enhancer = ImageEnhance.Brightness(upscaled)
        upscaled = enhancer.enhance(brightness)
    
    output = BytesIO()
    upscaled.save(output, format=target_format.upper(), optimize=True)
    return output.getvalue(), f"vision-pro-upscale.{target_format}", media_type

def audio_extract_worker(source_bytes: bytes, output_format="mp3", bitrate="192k"):
    """Worker for Professional HIFI Audio Extraction."""
    import imageio_ffmpeg
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as source_file:
        source_path = source_file.name
        source_file.write(source_bytes)

    target_suffix = f".{output_format}"
    target_path = source_path.replace(".mp4", target_suffix)
    ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
    
    # Base command: No video (-vn)
    command = [ffmpeg_path, "-y", "-i", source_path, "-vn"]
    
    if output_format == "mp3":
        command += ["-acodec", "libmp3lame", "-b:a", bitrate]
    elif output_format == "wav":
        command += ["-acodec", "pcm_s16le"] # Lossless WAV
    elif output_format == "aac":
        command += ["-acodec", "aac", "-b:a", bitrate]
    
    command.append(target_path)

    try:
        subprocess.run(command, capture_output=False, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, check=True, timeout=120)
        with open(target_path, "rb") as f:
            payload = f.read()
            
        media_type = "audio/mpeg" if output_format == "mp3" else f"audio/{output_format}"
        return payload, f"hifi_audio.{output_format}", media_type
    except subprocess.CalledProcessError as e:
        err = e.stderr if e.stderr else "Unknown FFmpeg error"
        print(f"Extraction failed: {err}")
        raise RuntimeError(f"HIFI Audio Extraction failed: {err}")
    finally:
        for p in [source_path, target_path]:
            if os.path.exists(p):
                os.remove(p)
def image_compression_worker(source_bytes, max_width, max_height, quality, target_kb, output_format=None):
    """Worker for Professional Image Compression & Resizing."""
    from io import BytesIO
    from PIL import Image
    
    target_format, media_type = get_image_format(source_bytes, output_format)
    
    try:
        image = Image.open(BytesIO(source_bytes))
    except Exception:
        raise ValueError("Invalid image file")

    # Resize first
    image.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)

    # Convert to RGB if target format doesn't support alpha
    if target_format in {"jpeg", "bmp", "tiff"} and image.mode in ("RGBA", "LA", "P"):
        image = image.convert("RGB")

    output = BytesIO()
    
    if target_kb and target_format in {"jpeg", "webp"}:
        target_bytes = target_kb * 1024
        low, high = 5, 95
        best_buffer = None
        
        for _ in range(7):
            mid = (low + high) // 2
            temp_buffer = BytesIO()
            image.save(temp_buffer, format=target_format.upper(), quality=mid, optimize=True)
            size = temp_buffer.tell()
            
            if size <= target_bytes:
                best_buffer = temp_buffer
                low = mid + 1
            else:
                high = mid - 1
        
        if best_buffer:
            output = best_buffer
        else:
            image.save(output, format=target_format.upper(), quality=low, optimize=True)
    else:
        save_kwargs = {"optimize": True}
        if target_format in {"jpeg", "webp"}:
            save_kwargs["quality"] = max(1, min(quality, 95))
        image.save(output, format=target_format.upper(), **save_kwargs)

    return output.getvalue(), f"processed.{target_format}", media_type
