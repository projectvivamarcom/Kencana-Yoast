import os
from PIL import Image

for f in ['hero/hero-ecospan.png', 'exp-kanalum-praktis.jpg', 'hero-reng-asimetris.webp']:
    for root in ['frontend/website/public/assets/roofing-walling/atap', 'frontend/website/public/assets/struktural']:
        p = os.path.join(root, f)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB')
            w, h = im.size
            print(f"{f}: size={w}x{h}")
            pts = [(int(w * i / 10), h // 2) for i in range(10)]
            print(f"  sample colors: {[im.getpixel(pt) for pt in pts]}")
