import os
import glob
from PIL import Image

screenshots_dir = 'scratch/screenshots'
crops_dir = 'scratch/banner_crops'
os.makedirs(crops_dir, exist_ok=True)

files = sorted(glob.glob(os.path.join(screenshots_dir, '*.png')))

for f in files:
    name = os.path.basename(f)
    im = Image.open(f)
    w, h = im.size
    # The banner is roughly in the middle height: y=100 to y=600
    # Let's crop y from 50 to 550
    crop = im.crop((0, max(0, int(h * 0.1)), w, min(h, int(h * 0.9))))
    crop.save(os.path.join(crops_dir, name))

print(f"Saved {len(files)} banner crops in {crops_dir}")

