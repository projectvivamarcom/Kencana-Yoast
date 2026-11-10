from PIL import Image
import numpy as np
import os

images = [
    'kr5-card-tampungan-clean.png',
    'kr5-card-sambungan-clean.png',
    'kr5-card-dayaalir-clean.png',
    'kr3.png',
    'kr3-card-sambungan-clean.png',
    'kr3-card-dayaalir-clean.png',
    'ecosnap-showcase-tampungan-efisien.png',
    'ecosnap-showcase-sambungan-rapat.png',
    'ecosnap-showcase-pengikat-kuat.png',
    'ecospan-card-tampungan-clean.png',
    'ecospan-card-sambungan-clean.png',
    'ecospan-card-dayaalir-clean.png',
    'trimlock-card-tampungan-clean.png',
    'trimlock-card-sambungan-clean.png',
    'trimlock-card-dayaalir-clean.png',
]

base_dir = 'frontend/website/public/assets/roofing-walling/atap/'

for img_name in images:
    p = os.path.join(base_dir, img_name)
    if not os.path.exists(p):
        print(f'{img_name}: NOT FOUND')
        continue
    im = Image.open(p)
    arr = np.array(im)
    if arr.ndim == 3 and arr.shape[2] == 4:
        mask = arr[:, :, 3] > 10
    elif arr.ndim == 3:
        mask = np.any(arr < 250, axis=2)
    else:
        mask = np.ones(arr.shape, dtype=bool)
    
    if np.any(mask):
        rows = np.where(np.any(mask, axis=1))[0]
        cols = np.where(np.any(mask, axis=0))[0]
        rmin, rmax = rows[0], rows[-1]
        cmin, cmax = cols[0], cols[-1]
        w_content = cmax - cmin
        h_content = rmax - rmin
        w_ratio = w_content / im.size[0]
        h_ratio = h_content / im.size[1]
        print(f'{img_name} (size: {im.size}): content bbox: ({cmin}, {rmin}, {cmax}, {rmax}), content: {w_content}x{h_content}, fill: {w_ratio:.1%}w, {h_ratio:.1%}h')
    else:
        print(f'{img_name} (size: {im.size}): EMPTY')
