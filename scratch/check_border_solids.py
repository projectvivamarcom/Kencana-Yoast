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
        # inspect near-border pixels
        alpha = arr[:, :, 3]
        border_alpha = np.concatenate([alpha[0, :], alpha[-1, :], alpha[:, 0], alpha[:, -1]])
        border_solid = (border_alpha > 200).sum()
        total_border = len(border_alpha)
        print(f'{name:35} border solid: {border_solid}/{total_border}')
    else:
        print(f'{name:35} mode: {im.mode}')
