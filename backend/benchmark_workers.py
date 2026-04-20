import time
import os
import sys
from io import BytesIO
from PIL import Image

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from plugins.media_workers import background_remove_worker, image_compression_worker, image_upscale_worker

def benchmark():
    # Create a dummy image
    img = Image.new('RGB', (256, 256), color = 'red')
    img_byte_arr = BytesIO()
    img.save(img_byte_arr, format='JPEG')
    source_bytes = img_byte_arr.getvalue()

    print("\n--- Worker Benchmarks ---")
    
    # 1. Image Compression
    start = time.time()
    image_compression_worker(source_bytes, 50, 50, 80, None, "jpeg")
    print(f"Image Compression: {time.time() - start:.3f}s")

    # 2. Background Removal (This will likely fail or take long if models are missing)
    print("Benchmarking Background Removal (this may take a while)...")
    try:
        start = time.time()
        background_remove_worker(source_bytes)
        print(f"Background Removal: {time.time() - start:.3f}s")
    except Exception as e:
        print(f"Background Removal Failed: {e}")

    # 3. Image Upscale
    print("Benchmarking Image Upscale...")
    try:
        start = time.time()
        image_upscale_worker(source_bytes, 2.0, True)
        print(f"Image Upscale: {time.time() - start:.3f}s")
    except Exception as e:
        print(f"Image Upscale Failed: {e}")

if __name__ == "__main__":
    benchmark()
