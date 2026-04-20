import os
import subprocess
import tempfile
import imageio_ffmpeg
import sys

# Add backend to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from plugins.media_workers import video_to_gif_worker

def test_worker_robustness():
    print("Testing video_to_gif_worker robustness...")
    
    # 1. Create a dummy video buffer
    ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as f:
        temp_video = f.name
    
    try:
        # Generate 1 second of test video
        subprocess.run([
            ffmpeg_path, "-y", "-f", "lavfi", "-i", "testsrc=duration=1:size=128x128:rate=10",
            "-pix_fmt", "yuv420p", temp_video
        ], check=True, capture_output=True)
        
        with open(temp_video, "rb") as f:
            source_bytes = f.read()
        
        print(f"Input video size: {len(source_bytes)} bytes")
        
        # 2. Run the worker
        print("Running worker...")
        payload, filename, media_type = video_to_gif_worker(source_bytes, fps=10, max_width=480)
        
        print(f"Worker Success!")
        print(f"Result filename: {filename}")
        print(f"Result media type: {media_type}")
        print(f"Result size: {len(payload)} bytes")
        
    except Exception as e:
        print(f"Worker failed: {e}")
        import traceback
        traceback.print_exc()
    finally:
        if os.path.exists(temp_video):
            os.remove(temp_video)

if __name__ == "__main__":
    test_worker_robustness()
