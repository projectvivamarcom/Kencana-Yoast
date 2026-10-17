from PIL import Image
import os

targets = [
    'frontend/website/public/assets/img/kalkulator/rangka-atap.webp',
    'frontend/website/public/assets/img/kalkulator/furing.webp',
    'frontend/website/assets/img/kalkulator/rangka-atap.webp',
    'frontend/website/assets/img/kalkulator/furing.webp',
    'frontend/website/assets/img/kalkulator/furinggg.png'
]

for t in targets:
    if os.path.exists(t):
        im = Image.open(t)
        fmt = im.format or ('WEBP' if t.endswith('.webp') else 'PNG')
        flipped = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        flipped.save(t, format=fmt)
        print('Flipped and saved:', t, flipped.size, fmt)
    else:
        print('Not found:', t)

print('Calculator images flipped successfully!')

