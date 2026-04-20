import asyncio
import sys
import os

# Add current directory to path so we can import local modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import init_db

async def run_init():
    print("🚀 Initializing Neon Hub Database...")
    try:
        await init_db()
        print("✅ Database tables created successfully.")
    except Exception as e:
        print(f"❌ Error during initialization: {e}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(run_init())
