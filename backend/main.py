import os
from dotenv import load_dotenv
load_dotenv()
import uuid
import asyncio
from io import BytesIO
from concurrent.futures import ProcessPoolExecutor
from typing import Literal

import redis.asyncio as redis
from fastapi import Cookie, FastAPI, Response, Depends, Request, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware

from models import IncrementResponse, ToolStatusResponse
from plugins import register_content_plugins, register_media_plugins
from tool_processor import ToolProcessor
from database import init_db, get_session
from schema import Guest
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from progress_streamer import stream_progress
from redis_utils import redis_client

AD_THRESHOLD = 4
COOKIE_NAME = "guest_id"
COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30  # 30 days

REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379/0")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "true").lower() == "true"

import threading
import time
from contextlib import asynccontextmanager
from sharing_manager import cleanup_old_shares

async def run_cleanup_loop():
    from database import engine
    from sqlmodel.ext.asyncio.session import AsyncSession
    from sqlalchemy.orm import sessionmaker
    
    AsyncSessionLocal = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    
    while True:
        try:
            async with AsyncSessionLocal() as session:
                await cleanup_old_shares(session)
        except Exception as e:
            print(f"Cleanup error: {e}")
        await asyncio.sleep(3600)  # Run once per hour

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables
    await init_db()
    
    # Initialize Process Pool for heavy tasks
    app.state.executor = ProcessPoolExecutor(max_workers=4)
    import task_manager
    task_manager.executor = app.state.executor
    
    # Start cleanup task in the background
    cleanup_task = asyncio.create_task(run_cleanup_loop())
    
    yield
    
    # Cancel cleanup task on shutdown
    cleanup_task.cancel()
    try:
        await cleanup_task
    except asyncio.CancelledError:
        pass
    
    # Shutdown process pool
    app.state.executor.shutdown()

app = FastAPI(title="Multi-Tool Web Hub API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# redis_client is now imported from redis_utils


def build_counter_key(guest_id: str) -> str:
    return f"ads:guest:{guest_id}:count"


def resolve_status(ad_views: int) -> Literal["locked", "unlocked"]:
    return "unlocked" if ad_views >= AD_THRESHOLD else "locked"


def ensure_guest_id(response: Response, guest_id: str | None) -> str:
    if guest_id:
        return guest_id

    generated_guest_id = str(uuid.uuid4())
    response.set_cookie(
        key=COOKIE_NAME,
        value=generated_guest_id,
        max_age=COOKIE_MAX_AGE_SECONDS,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="none" if COOKIE_SECURE else "lax",
    )
    return generated_guest_id


tool_processor = ToolProcessor(
    redis_client=redis_client,
    threshold=AD_THRESHOLD,
    cookie_name=COOKIE_NAME,
    ensure_guest_id=ensure_guest_id,
    build_counter_key=build_counter_key,
)


def tool_plugin(*, name: str, path: str, response_model=None, is_free: bool = False):
    def decorator(handler):
        tool_processor.register(
            name=name,
            path=path,
            handler=handler,
            response_model=response_model,
            is_free=is_free,
        )
        return handler

    return decorator


register_media_plugins(tool_plugin)
register_content_plugins(tool_plugin)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/progress/{task_id}")
async def get_task_progress(request: Request, task_id: str):
    return stream_progress(request, task_id)


@app.get("/result/{task_id}")
async def get_task_result(task_id: str):
    import json
    from fastapi.responses import FileResponse
    
    # 1. Fetch metadata from Redis
    metadata_raw = await redis_client.get(f"task:{task_id}:result")
    if not metadata_raw:
        raise HTTPException(status_code=404, detail="Result not ready or task not found")
    
    metadata = json.loads(metadata_raw)
    file_path = metadata.get("path")
    filename = metadata.get("filename")
    media_type = metadata.get("media_type", "application/octet-stream")
    
    # 2. Verify file exists
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Result file missing from disk")
    
    # 3. Serve via FileResponse
    return FileResponse(
        path=file_path,
        media_type=media_type,
        filename=filename,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@app.post("/ads/increment", response_model=IncrementResponse)
async def increment_ads(
    response: Response,
    guest_id: str | None = Cookie(default=None, alias=COOKIE_NAME),
    session: AsyncSession = Depends(get_session)
) -> IncrementResponse:
    active_guest_id = ensure_guest_id(response, guest_id)
    
    # Update Redis (Fast counter)
    counter_key = build_counter_key(active_guest_id)
    ad_views = await redis_client.incr(counter_key)
    
    # Persist to SQL (Source of truth)
    guest = await session.get(Guest, active_guest_id)
    if not guest:
        guest = Guest(id=active_guest_id, ad_views=ad_views)
        session.add(guest)
    else:
        guest.ad_views = ad_views
    await session.commit()
    
    status = resolve_status(ad_views)
    return IncrementResponse(guest_id=active_guest_id, ad_views=ad_views, status=status)


@app.get("/tools/check-status", response_model=ToolStatusResponse)
async def check_tool_status(
    response: Response,
    guest_id: str | None = Cookie(default=None, alias=COOKIE_NAME),
    session: AsyncSession = Depends(get_session)
) -> ToolStatusResponse:
    active_guest_id = ensure_guest_id(response, guest_id)
    counter_key = build_counter_key(active_guest_id)
    
    # Try Redis first
    ad_views_raw = await redis_client.get(counter_key)
    
    if ad_views_raw is not None:
        ad_views = int(ad_views_raw)
    else:
        # Fallback to DB
        guest = await session.get(Guest, active_guest_id)
        if guest:
            ad_views = guest.ad_views
            # Backfill Redis
            await redis_client.set(counter_key, ad_views)
        else:
            ad_views = 0
            
    status = resolve_status(ad_views)
    return ToolStatusResponse(guest_id=active_guest_id, ad_views=ad_views, status=status)


from fastapi.responses import FileResponse
from sharing_manager import get_shared_file

@app.get("/share/{shared_id}")
async def get_shared_resource(shared_id: str, session: AsyncSession = Depends(get_session)):
    file_path, original_name = await get_shared_file(session, shared_id)
    if not file_path:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Shared resource not found or expired")
        
    return FileResponse(
        path=file_path,
        filename=original_name,
        media_type="application/octet-stream"
    )

tool_processor.mount_routes(app)
