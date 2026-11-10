import os
from PIL import Image
import numpy as np

base = 'frontend/website/public/assets/roofing-walling/aksesoris'
cards = [
    # 1. Nok Cropping
    'nok-cropping-showcase-card1',
    'nok-cropping-showcase-card2',
    'nok-cropping-showcase-card3',
    # 2. Nok Genteng
    'nok-genteng-showcase-card1',
    'nok-genteng-showcase-card2',
    'nok-genteng-showcase-card3',
    # 3. Nok Bulat
    'nok-bulat-showcase-card1',
    'nok-bulat-showcase-card2',
    'nok-bulat-showcase-card3',
    # 4. Nok Standart
    'nok-standart-showcase-card1',
    'nok-standart-showcase-card2',
    'nok-standart-showcase-card3',
    # 5. Atap Lengkung
    'atap-lengkung-showcase-card1',
    'atap-lengkung-showcase-card2',
    'atap-lengkung-showcase-card3',
    # 6. Nok SPC
    'nok-spc-showcase-card1',
    'nok-spc-showcase-card2',
    'nok-spc-showcase-card3',
    # 7. Turbin Ventilator
    'turbin-ventilator-showcase-card1',
    'turbin-ventilator-showcase-card2',
    'turbin-ventilator-showcase-card3',
]

for name in cards:
    p = os.path.join(base, f'{name}.png')
    im = Image.open(p)
    arr = np.array(im)
    # Check non-white, non-transparent bounding box
    if im.mode == 'RGBA':
        mask = (arr[:, :, 3] > 20) & ((arr[:, :, 0] < 250) | (arr[:, :, 1] < 250) | (arr[:, :, 2] < 250))
    else:
        mask = (arr[:, :, 0] < 250) | (arr[:, :, 1] < 250) | (arr[:, :, 2] < 250)
    
    rows = np.where(mask.any(axis=1))[0]
    cols = np.where(mask.any(axis=0))[0]
    if len(rows) and len(cols):
        bbox = (cols[0], rows[0], cols[-1], rows[-1])
        w = cols[-1] - cols[0] + 1
        h = rows[-1] - rows[0] + 1
        print(f'{name:35} size={im.size!s:12} bbox={bbox!s:20} obj_dim={w}x{h}')
    else:
        print(f'{name:35} size={im.size!s:12} EMPTY!')
