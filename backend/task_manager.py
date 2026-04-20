import asyncio
import uuid
import functools
import os
import tempfile
from typing import Any, Callable, Dict
from concurrent.futures import ProcessPoolExecutor
from redis_utils import redis_client

# This will be populated from main.py's app.state.executor
executor: ProcessPoolExecutor = None

def run_in_executor(func: Callable, *args, **kwargs) -> asyncio.Future:
    """Helper to run a synchronous function in the process pool."""
    loop = asyncio.get_event_loop()
    return loop.run_in_executor(executor, functools.partial(func, *args, **kwargs))

async def handle_background_task(task_id: str, func: Callable, *args, **kwargs):
    """
    Executes a function in the process pool, updates progress in Redis,
    and stores the resulting file on disk.
    """
    from progress_streamer import set_progress
    from sharing_manager import SHARED_ROOT
    
    try:
        # 1. Initial Progress
        await set_progress(task_id, 10)
        
        # 2. Run the heavy work in worker process
        # Returns (bytes, filename, media_type)
        result = await run_in_executor(func, *args, **kwargs)
        
        if not result or len(result) != 3:
            raise ValueError("Worker returned invalid result format")
            
        payload, filename, media_type = result
        
        # 3. Save result to Disk (temp_shared)
        # We reuse the SHARED_ROOT logic for consistency
        save_id = str(uuid.uuid4())
        session_path = SHARED_ROOT / f"task_{save_id}"
        session_path.mkdir(exist_ok=True, parents=True)
        
        ext = os.path.splitext(filename)[1]
        file_path = session_path / f"result{ext}"
        
        with open(file_path, "wb") as f:
            f.write(payload)
            
        # 4. Store metadata in Redis
        # Key: task:{task_id}:result
        metadata = {
            "path": str(file_path),
            "filename": filename,
            "media_type": media_type
        }
        import json
        await redis_client.set(f"task:{task_id}:result", json.dumps(metadata), ex=3600)
        
        # 5. Final Progress
        await set_progress(task_id, 100)
        
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"Task {task_id} failed: {e}\n{error_trace}")
        await set_progress(task_id, -1) # -1 for failure
