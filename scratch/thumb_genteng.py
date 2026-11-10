from PIL import Image

for name in ['genteng-klasik', 'genteng-rocky', 'genteng-tora-tora']:
    im = Image.open(f'frontend/website/public/assets/img/{name}.webp')
    im_thumb = im.copy()
    im_thumb.thumbnail((600, 400))
    im_thumb.save(f'scratch/thumb_{name}.png')
print('Saved thumbs')
