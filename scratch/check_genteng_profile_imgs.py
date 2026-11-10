from PIL import Image

for name in ['genteng-cakra-2.webp', 'genteng-klasik.webp', 'genteng-rocky.webp', 'genteng-tora-tora.webp']:
    p = f'frontend/website/public/assets/img/{name}'
    try:
        im = Image.open(p)
        print(f'{name}: size={im.size}, mode={im.mode}')
    except Exception as e:
        print(f'{name}: {e}')
