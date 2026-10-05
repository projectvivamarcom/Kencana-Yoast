from PIL import Image

im_raw = Image.open('public/assets/struktural/prod-cnp-baja-raw.webp')
print('Raw size:', im_raw.size, 'Mode:', im_raw.mode)
bbox = im_raw.getbbox()
print('Raw bbox:', bbox)

# Check card-clean-cnp or similar if exists
import os
for f in os.listdir('public/assets/struktural'):
    if 'cnp' in f.lower():
        im = Image.open(os.path.join('public/assets/struktural', f))
        print(f, im.size, im.mode)
