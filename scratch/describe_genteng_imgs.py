from PIL import Image
import numpy as np

for name in ['cakra', 'klasik', 'rocky', 'toratora']:
    p = f'scratch/inspect_raw_{name}.png'
    im = Image.open(p)
    print(f'raw_{name} size={im.size}')

# Let's inspect detil-produk-genteng-klasik.webp
im_klasik = Image.open('frontend/website/public/assets/img/detil-produk-genteng-klasik.webp')
print('detil-produk-genteng-klasik size:', im_klasik.size)
# What is this image? Is it a technical drawing or a 3-card frame?
