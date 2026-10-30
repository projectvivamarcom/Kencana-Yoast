import os
from PIL import Image

crops_dir = 'scratch/banner_crops'

def inspect_page(name):
    p = os.path.join(crops_dir, name + '.png')
    if not os.path.exists(p):
        print(f"Not found: {p}")
        return
    im = Image.open(p).convert('RGB')
    w, h = im.size
    print(f"\n=== {name} ({w}x{h}) ===")
    
    # Check 5 vertical points at x=200, 350, 500, 650, 800, 950, 1100
    for x in [200, 350, 500, 650, 800, 950, 1100]:
        colors = [im.getpixel((x, y)) for y in range(150, 350, 40)]
        print(f"  x={x}: {colors}")

test_list = [
    'detail-produk-dekoratif-para-para',
    'produk-sub-page-dekoratif-louvre',
    'detail-produk-roofingwailing-atap-kr3-760',
    'detail-produk-roofing-wailing-genteng-genteng-cakra',
    'detail-produk-roofing-wailing-genteng-genteng-klasik',
    'detail-produk-roofing-wailing-genteng-genteng-rocky',
    'detail-produk-roofingwailing-atap-ecospan-7501000',
    'detail-produk-struktural-baja-berat-cnp-baja-hitam',
    'detail-produk-struktural-rangka-atap-reng',
    'detail-produk-struktural-rangka-plafon-hollow',
    'detail-produk-struktural-struktural-decking-kf-620',
    'detail-produk-roofingwailing-atap-ecolip'
]

for t in test_list:
    inspect_page(t)

