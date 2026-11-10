import os
from PIL import Image
import numpy as np

src_dir = 'frontend/website/public/assets/roofing-walling/aksesoris'
cards = [
    'nok-cropping-showcase-card1',
    'nok-cropping-showcase-card2',
    'nok-cropping-showcase-card3',
    'nok-genteng-showcase-card1',
    'nok-genteng-showcase-card2',
    'nok-genteng-showcase-card3',
    'nok-bulat-showcase-card1',
    'nok-bulat-showcase-card2',
    'nok-bulat-showcase-card3',
    'nok-standart-showcase-card1',
    'nok-standart-showcase-card2',
    'nok-standart-showcase-card3',
    'atap-lengkung-showcase-card1',
    'atap-lengkung-showcase-card2',
    'atap-lengkung-showcase-card3',
    'nok-spc-showcase-card1',
    'nok-spc-showcase-card2',
    'nok-spc-showcase-card3',
    'turbin-ventilator-showcase-card1',
    'turbin-ventilator-showcase-card2',
    'turbin-ventilator-showcase-card3',
]

for name in cards:
    p = os.path.join(src_dir, f'{name}.png')
    im = Image.open(p)
    arr = np.array(im)
    if im.mode == 'RGBA':
        # where alpha > 10, is color < 245 on the outer border?
        top = (arr[0, :, 3] > 10) & np.any(arr[0, :, :3] < 245, axis=1)
        bottom = (arr[-1, :, 3] > 10) & np.any(arr[-1, :, :3] < 245, axis=1)
        left = (arr[:, 0, 3] > 10) & np.any(arr[:, 0, :3] < 245, axis=1)
        right = (arr[:, -1, 3] > 10) & np.any(arr[:, -1, :3] < 245, axis=1)
        if top.any() or bottom.any() or left.any() or right.any():
            print(f'NOTE: {name} has colored boundary pixels: T:{top.sum()} B:{bottom.sum()} L:{left.sum()} R:{right.sum()}')
        else:
            print(f'{name}: Pure transparent/white edge OK')
