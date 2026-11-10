from PIL import Image
import numpy as np

for name in ['c0', 'c1', 'c2']:
    im = Image.open(f'scratch/rocky_{name}_view.png')
    arr = np.array(im)
    mask = np.any(arr[:, :, :3] < 220, axis=2) & (arr[:, :, 3] > 0)
    rows = np.where(np.any(mask, axis=1))[0]
    cols = np.where(np.any(mask, axis=0))[0]
    if len(rows) and len(cols):
        crop = im.crop((cols[0], rows[0], cols[-1], rows[-1]))
        crop.save(f'scratch/rocky_{name}_tight.png')
        print(f'{name} tight crop size:', crop.size)
