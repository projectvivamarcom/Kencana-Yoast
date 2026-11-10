from PIL import Image

for name in ['cakra', 'klasik', 'rocky', 'toratora']:
    p = f'frontend/website/public/assets/roofing-walling/genteng/raw-{name}.png'
    try:
        im = Image.open(p)
        print(f'raw-{name}: {im.size}, mode={im.mode}')
    except Exception as e:
        print(f'raw-{name}: {e}')

for name in ['cakra', 'klasik', 'tora-tora']:
    p = f'frontend/website/public/assets/img/detil-produk-genteng-{name}.webp'
    try:
        im = Image.open(p)
        print(f'detil-produk-genteng-{name}: {im.size}, mode={im.mode}')
    except Exception as e:
        print(f'detil-produk-genteng-{name}: {e}')
