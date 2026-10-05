from PIL import Image

for name in ['card-clean-kanalum.png', 'card-clean-cnp-baja-hitam.png', 'card-clean-cnp-baja.png']:
    im = Image.open('public/assets/struktural/' + name)
    print(name, im.size, im.mode)
    bbox = im.getbbox()
    print('  bbox:', bbox)
    crop = im.crop(bbox)
    print('  crop size:', crop.size)
