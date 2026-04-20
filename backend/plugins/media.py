import os
import subprocess
import tempfile
from io import BytesIO
from typing import Callable, Literal

from fastapi import File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlmodel.ext.asyncio.session import AsyncSession
from sharing_manager import save_for_sharing
from task_manager import handle_background_task
import plugins.media_workers as workers
import uuid

class ImageProcessResponse(BaseModel):
    share_id: str
    filename: str

class TaskAcceptedResponse(BaseModel):
    task_id: str


def register_media_plugins(tool_plugin: Callable):
    @tool_plugin(name="image-compress-resize", path="/tools/image/compress-resize", is_free=True)
    async def image_compress_resize_plugin(
        file: UploadFile = File(...),
        max_width: int = Form(1280),
        max_height: int = Form(1280),
        quality: int = Form(80),
        target_kb: int = Form(None),
        output_format: str | None = Form(None),
        session: AsyncSession = None,
    ):
        task_id = str(uuid.uuid4())
        source_bytes = await file.read()
        
        import asyncio
        asyncio.create_task(handle_background_task(
            task_id, workers.image_compression_worker, 
            source_bytes, max_width, max_height, quality, target_kb, output_format
        ))
        
        return TaskAcceptedResponse(task_id=task_id)

    @tool_plugin(name="video-to-gif", path="/tools/video/to-gif", is_free=True)
    async def video_to_gif_plugin(
        file: UploadFile = File(...),
        fps: int = Form(10),
        max_width: int = Form(480),
        session: AsyncSession = None,
    ):
        task_id = str(uuid.uuid4())
        source_bytes = await file.read()
        
        # Start background processing
        import asyncio
        asyncio.create_task(handle_background_task(
            task_id, workers.video_to_gif_worker, source_bytes, fps, max_width
        ))
        
        return TaskAcceptedResponse(task_id=task_id)

    @tool_plugin(name="background-remove", path="/tools/background-remove", is_free=True)
    async def background_remove_plugin(
        file: UploadFile = File(...), 
        output_format: str | None = Form(None),
        model: str = Form("u2net"),
        alpha_matting: str = Form("false"),
        session: AsyncSession = None
    ):
        task_id = str(uuid.uuid4())
        source_bytes = await file.read()
        
        is_matting = alpha_matting.lower() == "true"
        
        import asyncio
        asyncio.create_task(handle_background_task(
            task_id, workers.background_remove_worker, 
            source_bytes, output_format, model, is_matting
        ))
        
        return TaskAcceptedResponse(task_id=task_id)

    @tool_plugin(name="social-audio-extract", path="/tools/social-media/audio-extract", is_free=True)
    async def social_audio_extract_plugin(
        file: UploadFile = File(...), 
        output_format: str = Form("mp3"),
        bitrate: str = Form("192k"),
        session: AsyncSession = None
    ):
        task_id = str(uuid.uuid4())
        source_bytes = await file.read()
        
        import asyncio
        asyncio.create_task(handle_background_task(
            task_id, workers.audio_extract_worker, source_bytes, output_format, bitrate
        ))
        
        return TaskAcceptedResponse(task_id=task_id)

    @tool_plugin(name="image-upscale", path="/tools/image/upscale", is_free=True)
    async def image_upscale_plugin(
        file: UploadFile = File(...),
        scale: float = Form(2.0),
        denoise: str = Form("true"),
        sharpen: str = Form("false"),
        brightness: float = Form(1.0),
        output_format: str | None = Form(None),
        session: AsyncSession = None,
    ):
        task_id = str(uuid.uuid4())
        source_bytes = await file.read()
        
        do_denoise = denoise.lower() == "true"
        do_sharpen = sharpen.lower() == "true"
        
        import asyncio
        asyncio.create_task(handle_background_task(
            task_id, workers.image_upscale_worker, 
            source_bytes, scale, do_denoise, do_sharpen, brightness, output_format
        ))
        
        return TaskAcceptedResponse(task_id=task_id)
