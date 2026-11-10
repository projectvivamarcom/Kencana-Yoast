from PIL import Image

for name in ['klasik', 'tora-tora']:
    im = Image.open(f'frontend/website/public/assets/img/detil-produk-genteng-{name}.webp')
    im.save(f'scratch/inspect_genteng_{name}.png')

for name in ['cakra', 'klasik', 'rocky', 'toratora']:
    im = Image.open(f'frontend/website/public/assets/roofing-walling/genteng/raw-{name}.png')
    im.save(f'scratch/inspect_raw_{name}.png')

print('Saved inspect images')
