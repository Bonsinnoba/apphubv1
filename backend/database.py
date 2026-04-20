import os
from dotenv import load_dotenv
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlmodel import SQLModel, create_engine
from sqlmodel.ext.asyncio.session import AsyncSession

load_dotenv()

# Default to local SQLite for the "manual" feel, but supports Postgres via env
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./neonhub.db")

# Async engine for FastAPI high-performance paths
engine = create_async_engine(DATABASE_URL, echo=False, future=True)

async def init_db():
    async with engine.begin() as conn:
        # For SQLite, we might need to enable foreign keys, but SQLModel handles base table creation
        await conn.run_sync(SQLModel.metadata.create_all)

async def get_session() -> AsyncSession:
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session() as session:
        yield session
