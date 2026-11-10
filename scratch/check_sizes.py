from PIL import Image

for path in [
    'frontend/website/public/assets/roofing-walling/atap/detil-produk-ecoclip.webp',
    'frontend/website/public/assets/roofing-walling/atap/Detail-Produk-KR10-760.png'
]:
    try:
        im = Image.open(path)
        print(path, im.size)
    except Exception as e:
        print(path, e)
