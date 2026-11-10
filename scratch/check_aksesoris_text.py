import os, glob
from PIL import Image
import numpy as np

src_dir = 'frontend/website/public/assets/roofing-walling/aksesoris'
cards = [
    'nok-cropping-showcase-card1.png',
    'nok-cropping-showcase-card2.png',
    'nok-cropping-showcase-card3.png',
    'nok-genteng-showcase-card1.png',
    'nok-genteng-showcase-card2.png',
    'nok-genteng-showcase-card3.png',
    'nok-bulat-showcase-card1.png',
    'nok-bulat-showcase-card2.png',
    'nok-bulat-showcase-card3.png',
    'nok-standart-showcase-card1.png',
    'nok-standart-showcase-card2.png',
    'nok-standart-showcase-card3.png',
    'atap-lengkung-showcase-card1.png',
    'atap-lengkung-showcase-card2.png',
    'atap-lengkung-showcase-card3.png',
    'nok-spc-showcase-card1.png',
    'nok-spc-showcase-card2.png',
    'nok-spc-showcase-card3.png',
    'turbin-ventilator-showcase-card1.png',
    'turbin-ventilator-showcase-card2.png',
    'turbin-ventilator-showcase-card3.png'
]

for name in cards:
    p = os.path.join(src_dir, name)
    if not os.path.exists(p):
        print('MISSING:', name)
        continue
    im = Image.open(p)
    arr = np.array(im)
    if im.mode == 'RGBA':
        alpha = arr[:, :, 3]
        solid = alpha > 20
        # check if there are small disconnected islands (potential stray text)
        print(f'{name:38} size={im.size!s:12} solid_ratio={solid.sum()/(im.size[0]*im.size[1]):.2f}')
    else:
        print(f'{name:38} size={im.size!s:12} mode={im.mode}')
