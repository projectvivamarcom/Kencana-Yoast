import os
from PIL import Image

images = [
    # Spring Clip
    'frontend/website/public/assets/greenhouse/spring-clip-detail-cengkraman.webp',
    'frontend/website/public/assets/greenhouse/spring-clip-detail-pemasangan.webp',
    'frontend/website/public/assets/greenhouse/spring-clip-detail-tahan-karat.webp',
    # Kanal C
    'frontend/website/public/assets/struktural/showcase-kanal-c-kokoh.webp',
    'frontend/website/public/assets/struktural/showcase-kanal-c-az100.webp',
    'frontend/website/public/assets/struktural/showcase-kanal-c-tahan-karat.webp',
    # Reng
    'frontend/website/public/assets/struktural/showcase-reng-tak-merosot.webp',
    'frontend/website/public/assets/struktural/showcase-reng-az100.webp',
    'frontend/website/public/assets/struktural/showcase-reng-tahan-karat.webp',
    # Shadow Line
    'frontend/website/public/assets/struktural/part-shadow-line-efek.png',
    'frontend/website/public/assets/struktural/part-shadow-line-retak.png',
    'frontend/website/public/assets/struktural/part-shadow-line-profil.png'
]

for p in images:
    if os.path.exists(p):
        im = Image.open(p)
        print(f'{os.path.basename(p):40} size={im.size!s:12} mode={im.mode}')
    else:
        print(f'{os.path.basename(p):40} NOT FOUND!')
