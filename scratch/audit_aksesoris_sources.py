import os
from PIL import Image
import numpy as np

base_public = 'frontend/website/public/assets/roofing-walling/aksesoris'
base_scratch = 'frontend/website/scratch'

products = [
    ('nok-cropping', 'Nok Cropping'),
    ('nok-genteng', 'Nok Genteng'),
    ('nok-bulat', 'Nok Bulat'),
    ('nok-standart', 'Nok Atap Standart'),
    ('atap-lengkung', 'Nok Atap Lengkung'),
    ('nok-spc', 'Nok SPC'),
    ('turbin-ventilator', 'Turbin Ventilator')
]

for p_key, p_name in products:
    print(f'\n=== {p_name} ({p_key}) ===')
    for c_num in [1, 2, 3]:
        png_name = f'{p_key}-showcase-card{c_num}.png'
        png_path = os.path.join(base_public, png_name)
        if os.path.exists(png_path):
            im = Image.open(png_path)
            arr = np.array(im)
            # check if RGBA
            has_alpha = im.mode == 'RGBA'
            alpha = arr[:, :, 3] if has_alpha else np.ones(im.size[::-1]) * 255
            solid = (alpha > 50).sum()
            print(f'  Card {c_num}: {png_name:35} {im.size!s:12} mode={im.mode} solid_pixels={solid}')
        else:
            print(f'  Card {c_num}: {png_name} NOT FOUND!')
