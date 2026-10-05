import os
from PIL import Image

# Search all files in public for anything with similar aspect or name
for root, dirs, files in os.walk('public'):
    for f in files:
        if any(f.lower().endswith(x) for x in ['.png', '.jpg', '.webp']):
            p = os.path.join(root, f)
            if any(k in f.lower() for k in ['kanalum', 'cnp', 'baja', 'berat', '22', '33', 'c150']):
                try:
                    im = Image.open(p)
                    print(p, im.size)
                except:
                    pass
