import os
from PIL import Image

pairs = [
    ('kanal-c-kokoh', 'frontend/website/public/assets/struktural/showcase-kanal-c-kokoh.webp'),
    ('kanal-c-sni', 'frontend/website/public/assets/struktural/part-kanal-c-sni.png'),
    ('kanal-c-az100', 'frontend/website/public/assets/struktural/showcase-kanal-c-az100.webp'),
    ('kanal-c-part-az100', 'frontend/website/public/assets/struktural/part-kanal-c-az100.png'),
    ('kanal-c-karat', 'frontend/website/public/assets/struktural/showcase-kanal-c-tahan-karat.webp'),
    ('kanal-c-part-karat', 'frontend/website/public/assets/struktural/part-kanal-c-tahankarat.png'),
    ('reng-merosot', 'frontend/website/public/assets/struktural/showcase-reng-tak-merosot.webp'),
    ('reng-part-merosot', 'frontend/website/public/assets/struktural/part-reng-tak-merosot.png'),
    ('reng-az100', 'frontend/website/public/assets/struktural/showcase-reng-az100.webp'),
    ('reng-part-az100', 'frontend/website/public/assets/struktural/part-reng-az100.png'),
    ('reng-karat', 'frontend/website/public/assets/struktural/showcase-reng-tahan-karat.webp'),
    ('reng-part-karat', 'frontend/website/public/assets/struktural/part-reng-tahankarat.png')
]

for name, p in pairs:
    im = Image.open(p)
    print(f'{name:20} {im.size!s:12} {im.mode}')
