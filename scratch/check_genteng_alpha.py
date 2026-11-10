from PIL import Image
import numpy as np

for name in ['cakra', 'klasik', 'rocky', 'toratora']:
    print(f'=== {name.upper()} ===')
    for kind in ['tampungan', 'sambungan', 'dayaalir']:
        p = f'frontend/website/public/assets/roofing-walling/genteng/genteng-{name}-card-{kind}-clean.png'
        im = Image.open(p)
        arr = np.array(im)
        alpha = arr[:, :, 3] if arr.shape[2] == 4 else None
        has_transparency = np.any(alpha < 255) if alpha is not None else False
        print(f'  {kind}: size={im.size}, transparent={has_transparency}')
