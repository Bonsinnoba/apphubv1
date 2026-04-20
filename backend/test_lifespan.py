import asyncio
from main import lifespan
from fastapi import FastAPI

app = FastAPI()

async def test_lifespan():
    print("Starting lifespan...")
    try:
        async with lifespan(app):
            print("Lifespan entered! Yielded!")
            await asyncio.sleep(2)
            print("Done waiting.")
        print("Lifespan exited ok!")
    except Exception as e:
        print("Error:", e)
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    asyncio.run(test_lifespan())
