from PIL import Image

for name in ['cakra', 'klasik', 'rocky', 'toratora']:
    im = Image.open(f'frontend/website/public/assets/roofing-walling/genteng/raw-{name}.png')
    print(f'*** raw-{name} ({im.size}) ***')
    # Save 4 vertical quarters
    h = im.height
    for q in range(4):
        sq = im.crop((0, q*h//4, im.width, (q+1)*h//4))
        sq.save(f'scratch/{name}_q{q}.png')

print('Saved quarters')
