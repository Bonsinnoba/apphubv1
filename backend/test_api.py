import requests

def test():
    from PIL import Image
    from io import BytesIO
    
    img = Image.new('RGB', (100, 100), color = 'red')
    img_byte_arr = BytesIO()
    img.save(img_byte_arr, format='JPEG')
    img_bytes = img_byte_arr.getvalue()
    
    files = {'file': ('test.jpg', img_bytes, 'image/jpeg')}
    data = {
        'max_width': 100,
        'max_height': 100,
        'quality': 80,
        'output_format': 'jpeg'
    }
    try:
        res = requests.post('http://127.0.0.1:8000/tools/image/compress-resize', data=data, files=files)
        print("Status", res.status_code)
        print("Json", res.text)
    except Exception as e:
        print("Error:", e)
        
if __name__ == '__main__':
    test()
