import sys
import os
from io import BytesIO
from PIL import Image

# Add backend to path
sys.path.append(os.path.abspath("."))

from plugins.media_workers import background_remove_worker

def test_bg_removal():
    print("Starting BG removal test...")
    # Create a simple red square image
    img = Image.new("RGB", (100, 100), color="red")
    buf = BytesIO()
    img.save(buf, format="PNG")
    source_bytes = buf.getvalue()

    try:
        print("Executing worker (using u2net pro model)...")
        processed_bytes, filename, mtype = background_remove_worker(source_bytes, model="u2net")
        print(f"Success! Result: {filename}, Type: {mtype}, Size: {len(processed_bytes)} bytes")
    except Exception as e:
        print(f"FAILED: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_bg_removal()
