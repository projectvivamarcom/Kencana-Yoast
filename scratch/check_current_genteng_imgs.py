from PIL import Image

for name in ['cakra', 'klasik', 'rocky', 'toratora']:
    for kind in ['tampungan', 'sambungan', 'dayaalir']:
        p = f'frontend/website/public/assets/roofing-walling/genteng/genteng-{name}-card-{kind}-clean.png'
        try:
            im = Image.open(p)
            print(f'{name} {kind}: size={im.size}, mode={im.mode}')
        except Exception as e:
            print(f'{name} {kind}: {e}')
