from PIL import Image

for f in [
    'frontend/website/public/assets/roofing-walling/genteng/banner-rocky.jpg',
    'frontend/website/public/assets/roofing-walling/genteng/spesifikasi-genteng-rocky.png',
    'frontend/website/public/assets/roofing-walling/genteng/genteng-rocky-banner.jpg',
    'frontend/website/public/assets/roofing-walling/genteng/hero/hero-rocky.webp'
]:
    try:
        im = Image.open(f)
        print(f, im.size)
    except Exception as e:
        print(f, e)
