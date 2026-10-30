import os
import glob
from PIL import Image

image_path = 'frontend/website/public/images/products/para-para/Group-48096602-1-scaled.jpg'
if os.path.exists(image_path):
    im = Image.open(image_path)
    print(f"Para-para banner image size: {im.size}")
else:
    print(f"Not found: {image_path}")


