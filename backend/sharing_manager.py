import os
import uuid
import shutil
import time
from pathlib import Path
from datetime import datetime, timedelta, timezone
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from schema import SharedResource

# Temporary storage for shared results
SHARED_ROOT = Path("temp_shared")
SHARED_ROOT.mkdir(exist_ok=True)

async def save_for_sharing(session: AsyncSession, file_path: str, filename: str, guest_id: str = None) -> str:
    """
    Copies a processed file to secure storage and registers it in the DB.
    """
    shared_id = str(uuid.uuid4())
    ext = os.path.splitext(filename)[1]
    
    # Create subfolder for this sharing session
    session_path = SHARED_ROOT / shared_id
    session_path.mkdir()
    
    # Copy file
    local_path = session_path / f"export{ext}"
    shutil.copy2(file_path, local_path)
    
    # Store in DB instead of metadata.txt
    resource = SharedResource(
        id=shared_id,
        guest_id=guest_id,
        original_filename=filename,
        local_path=str(local_path),
        expires_at=datetime.now(timezone.utc) + timedelta(hours=24)
    )
    session.add(resource)
    await session.commit()
        
    return shared_id

async def get_shared_file(session: AsyncSession, shared_id: str):
    """
    Retrieves the file path and original filename from the database.
    """
    statement = select(SharedResource).where(SharedResource.id == shared_id)
    result = await session.execute(statement)
    resource = result.scalar_one_or_none()
    
    if not resource:
        return None, None
        
    # Check if file actually exists on disk
    if not os.path.exists(resource.local_path):
        return None, None
        
    return resource.local_path, resource.original_filename

async def cleanup_old_shares(session: AsyncSession):
    """
    Removes shared folders and DB records older than their expiry.
    """
    now = datetime.now(timezone.utc)
    statement = select(SharedResource).where(SharedResource.expires_at < now)
    result = await session.execute(statement)
    expired_resources = result.scalars().all()
    
    for resource in expired_resources:
        # Remove folder on disk
        session_path = SHARED_ROOT / resource.id
        if session_path.exists():
            shutil.rmtree(session_path)
            
        # Delete from DB
        await session.delete(resource)
    
    await session.commit()
