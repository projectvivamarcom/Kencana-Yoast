import os
from PIL import Image

for fname in os.listdir('temp_images'):
    fpath = os.path.join('temp_images', fname)
    with Image.open(fpath) as im:
        print(f"=== {fname} ===")
        print(f"Size: {im.size}, Format: {im.format}, Mode: {im.mode}")
