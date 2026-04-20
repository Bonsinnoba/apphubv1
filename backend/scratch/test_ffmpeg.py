import os
import subprocess
import tempfile
import imageio_ffmpeg

def test_video_to_gif():
    # Create a dummy video using ffmpeg itself
    ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
    print(f"Using ffmpeg: {ffmpeg_path}")
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as f:
        source_path = f.name
    
    try:
        # Generate 1 second of test video
        print("Generating test video...")
        subprocess.run([
            ffmpeg_path, "-y", "-f", "lavfi", "-i", "testsrc=duration=1:size=128x128:rate=10",
            "-pix_fmt", "yuv420p", source_path
        ], check=True, capture_output=True)
        print("Test video generated.")
        
        # Test palette generation
        palette_path = source_path + ".palette.png"
        print("Generating palette...")
        res1 = subprocess.run([
            ffmpeg_path, "-y", "-i", source_path,
            "-vf", "fps=10,scale=128:-1:flags=lanczos,palettegen",
            palette_path
        ], check=True, capture_output=True)
        print("Palette generated.")
        
        # Test GIF generation
        target_path = source_path + ".gif"
        print("Generating GIF...")
        res2 = subprocess.run([
            ffmpeg_path, "-y", "-i", source_path, "-i", palette_path,
            "-filter_complex", "fps=10,scale=128:-1:flags=lanczos[x];[x][1:v]paletteuse",
            target_path
        ], check=True, capture_output=True)
        print("GIF generated.")
        
        if os.path.exists(target_path):
            print(f"Success! GIF size: {os.path.getsize(target_path)} bytes")
        
    except subprocess.CalledProcessError as e:
        print(f"Error: {e}")
        print(f"Stdout: {e.stdout.decode() if e.stdout else 'None'}")
        print(f"Stderr: {e.stderr.decode() if e.stderr else 'None'}")
    except Exception as e:
        print(f"Unexpected error: {e}")
    finally:
        for p in [source_path, palette_path, source_path + ".gif"]:
            if os.path.exists(p):
                os.remove(p)

if __name__ == "__main__":
    test_video_to_gif()
