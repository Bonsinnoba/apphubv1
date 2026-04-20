import logging
import sys
import os

logging.basicConfig(filename='server_err.txt', level=logging.DEBUG)

if __name__ == '__main__':
    try:
        import uvicorn
        print("Starting Uvicorn...")
        uvicorn.run("main:app", host="0.0.0.0", port=8000, log_level="debug", use_colors=False)
    except Exception as e:
        with open('server_err.txt', 'a') as f:
            import traceback
            f.write(traceback.format_exc())
        print("Failed:", e)
