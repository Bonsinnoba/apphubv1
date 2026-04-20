import asyncio
import json
from typing import Dict
from fastapi import Request
from fastapi.responses import StreamingResponse
from redis_utils import redis_client

async def set_progress(task_id: str, progress: float):
    """Sets progress for a specific task in Redis."""
    key = f"task:{task_id}:progress"
    await redis_client.set(key, min(100.0, max(0.0, progress)), ex=3600)

async def progress_generator(request: Request, task_id: str):
    """Generates SSE events for task progress from Redis."""
    key = f"task:{task_id}:progress"
    try:
        while True:
            if await request.is_disconnected():
                break

            progress_raw = await redis_client.get(key)
            progress = float(progress_raw) if progress_raw else 0.0
            
            # Yield progress as SSE event
            yield f"data: {json.dumps({'task_id': task_id, 'progress': progress})}\n\n"
            
            if progress >= 100.0 or progress < 0: # -1 for error
                # Give client a moment to receive the final state
                await asyncio.sleep(1)
                break
                
            await asyncio.sleep(0.5) # Poll frequency
    except Exception as e:
        print(f"SSE Error: {e}")
    finally:
        # We don't delete immediately to allow for reconnection
        pass

def stream_progress(request: Request, task_id: str):
    """Returns a StreamingResponse for SSE progress tracking."""
    return StreamingResponse(
        progress_generator(request, task_id),
        media_type="text/event-stream"
    )
