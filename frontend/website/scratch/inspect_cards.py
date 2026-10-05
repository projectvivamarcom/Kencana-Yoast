from PIL import Image

for f in ['card-clean-cnp-baja-hitam.png', 'card-clean-cnp-baja.png', 'card-clean-kanalum.png']:
    im = Image.open('public/assets/struktural/' + f)
    print(f, im.size, im.mode)
    print('  bbox:', im.getbbox())
    # check corners
    print('  top-left:', im.getpixel((0,0)))
