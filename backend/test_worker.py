import asyncio
import uuid
import sys
import os

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from plugins.media_workers import image_compression_worker
from task_manager import handle_background_task
import task_manager
from concurrent.futures import ProcessPoolExecutor

async def test():
    print("Testing locally without fastapi/redis if possible...")
    # Wait, handle_background_task uses redis. We should just test the worker directly.
    try:
        # Create a dummy image
        from PIL import Image
        from io import BytesIO
        img = Image.new('RGB', (100, 100), color = 'red')
        img_byte_arr = BytesIO()
        img.save(img_byte_arr, format='JPEG')
        source_bytes = img_byte_arr.getvalue()
        
        result, name, mt = image_compression_worker(source_bytes, max_width=50, max_height=50, quality=80, target_kb=None, output_format="jpeg")
        print("Worker succeeded! Name:", name)
    except Exception as e:
        print("Worker failed directly:", e)
        return

    # Now test with ProcessPoolExecutor
    print("Testing with ProcessPoolExecutor...")
    executor = ProcessPoolExecutor(max_workers=2)
    task_manager.executor = executor
    loop = asyncio.get_event_loop()
    
    try:
        import functools
        func = functools.partial(image_compression_worker, source_bytes, max_width=50, max_height=50, quality=80, target_kb=None, output_format="jpeg")
        res = await loop.run_in_executor(executor, func)
        print("Executor succeeded:", len(res[0]))
    except Exception as e:
        import traceback
        traceback.print_exc()
        print("Executor failed:", e)
    finally:
        executor.shutdown()

if __name__ == "__main__":
    asyncio.run(test())
