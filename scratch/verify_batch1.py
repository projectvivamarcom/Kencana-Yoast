from PIL import Image
import numpy as np

for name in ['ecosnap', 'ecospan', 'trimlock']:
    for ci in [1, 2, 3]:
        p = f'frontend/website/public/assets/roofing-walling/atap/{name}-showcase-card{ci}.webp'
        im = Image.open(p)
        print(f'{name} card{ci}: size={im.size}')
