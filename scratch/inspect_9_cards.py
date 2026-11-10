import os
from PIL import Image
import numpy as np

cards = [
    # Spring Clip
    ('spring-clip-c1', 'frontend/website/public/assets/greenhouse/spring-clip-detail-cengkraman.webp'),
    ('spring-clip-c2', 'frontend/website/public/assets/greenhouse/spring-clip-detail-pemasangan.webp'),
    ('spring-clip-c3', 'frontend/website/public/assets/greenhouse/spring-clip-detail-tahan-karat.webp'),
    # Kanal C
    ('kanal-c-c1', 'frontend/website/public/assets/struktural/showcase-kanal-c-kokoh.webp'),
    ('kanal-c-c2', 'frontend/website/public/assets/struktural/showcase-kanal-c-az100.webp'),
    ('kanal-c-c3', 'frontend/website/public/assets/struktural/showcase-kanal-c-tahan-karat.webp'),
    # Reng
    ('reng-c1', 'frontend/website/public/assets/struktural/showcase-reng-tak-merosot.webp'),
    ('reng-c2', 'frontend/website/public/assets/struktural/showcase-reng-az100.webp'),
    ('reng-c3', 'frontend/website/public/assets/struktural/showcase-reng-tahan-karat.webp')
]

for name, p in cards:
    im = Image.open(p)
    arr = np.array(im)
    print(f'=== {name} ({os.path.basename(p)}) ===')
    print(f'  Size: {im.size}, Mode: {im.mode}')
    if im.mode == 'RGBA':
        alpha = arr[:, :, 3]
        mask = (alpha > 20) & ((arr[:, :, 0] < 250) | (arr[:, :, 1] < 250) | (arr[:, :, 2] < 250))
    else:
        mask = (arr[:, :, 0] < 250) | (arr[:, :, 1] < 250) | (arr[:, :, 2] < 250)
    rows = np.where(mask.any(axis=1))[0]
    cols = np.where(mask.any(axis=0))[0]
    if len(rows) and len(cols):
        w = cols[-1] - cols[0] + 1
        h = rows[-1] - rows[0] + 1
        print(f'  Object bbox: ({cols[0]}, {rows[0]}, {cols[-1]}, {rows[-1]}), dim: {w}x{h}')
    else:
        print('  EMPTY!')
