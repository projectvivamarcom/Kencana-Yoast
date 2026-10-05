from PIL import Image

files = [
    'public/assets/struktural/prod-kanalum-clean.png',
    'public/assets/struktural/card-clean-kanalum.png',
    'public/assets/struktural/card-terkait-kanalum.png',
    'public/assets/struktural/prod-sub-kanalum.webp',
    'public/assets/struktural/prod-kanalum-raw.png'
]

for f in files:
    try:
        im = Image.open(f)
        print(f, im.size, im.mode, im.getbbox())
    except Exception as e:
        print(f, e)
