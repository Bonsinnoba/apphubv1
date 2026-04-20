import os
from dotenv import load_dotenv
# Ensure .env is loaded using absolute path from this file's directory
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))
import redis.asyncio as redis

REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379/0")

class MockAsyncRedis:
    def __init__(self):
        self.store = {}
    async def get(self, key):
        return self.store.get(key)
    async def set(self, key, value, ex=None):
        self.store[key] = str(value)
        return True
    async def incr(self, key, amount=1):
        val = int(self.store.get(key, 0)) + amount
        self.store[key] = str(val)
        return val
    async def ping(self):
        return True

if os.name == 'nt':
    # On local Windows machines, we almost always want the mock unless explicitly bypassable
    print("WARNING: Using in-memory Redis mock for local Windows development", flush=True)
    redis_client = MockAsyncRedis()
else:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)
