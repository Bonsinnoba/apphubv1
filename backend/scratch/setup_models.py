import os
import sys
import requests
from tqdm import tqdm

MODELS = {
    "u2net": "https://huggingface.co/skady/u2net/resolve/main/u2net.onnx",
    "u2netp": "https://huggingface.co/skady/u2netp/resolve/main/u2netp.onnx",
    "u2net_human_seg": "https://huggingface.co/skady/u2net_human_seg/resolve/main/u2net_human_seg.onnx",
}

def download_model(name, url):
    target_dir = os.path.expanduser("~/.u2net")
    os.makedirs(target_dir, exist_ok=True)
    target_path = os.path.join(target_dir, f"{name}.onnx")
    
    if os.path.exists(target_path):
        print(f"[OK] Model {name} already exists at {target_path}")
        return True

    print(f"[DN] Attempting to download {name} from {url}...")
    try:
        response = requests.get(url, stream=True, timeout=10)
        response.raise_for_status()
        total_size = int(response.headers.get('content-length', 0))
        
        with open(target_path, 'wb') as f, tqdm(
            desc=name,
            total=total_size,
            unit='iB',
            unit_scale=True,
            unit_divisor=1024,
        ) as bar:
            for data in response.iter_content(chunk_size=1024):
                size = f.write(data)
                bar.update(size)
        print(f"[OK] Success! {name} saved to {target_path}")
        return True
    except Exception as e:
        print(f"[ERR] Failed to download {name}: {e}")
        print(f"\n[MANUAL ACTION REQUIRED]")
        print(f"1. Download the file manually from: {url}")
        print(f"2. Move it to: {target_path}")
        return False

if __name__ == "__main__":
    print("--- AppHub AI Model Setup ---")
    results = []
    # prioritizing u2netp (small) and u2net (pro)
    for name in ["u2netp", "u2net"]:
        results.append(download_model(name, MODELS[name]))
    
    if all(results):
        print("\nVision Pro models are ready!")
    else:
        print("\nSome models failed. Check instructions above for manual installation.")
