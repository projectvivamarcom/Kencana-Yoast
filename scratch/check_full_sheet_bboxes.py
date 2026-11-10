from PIL import Image
import numpy as np

for name in ['genteng-klasik', 'genteng-rocky', 'genteng-tora-tora']:
    im = Image.open(f'frontend/website/public/assets/img/{name}.webp')
    arr = np.array(im)
    non_white = np.any(arr[:, :, :3] < 245, axis=2)
    rows = np.where(np.any(non_white, axis=1))[0]
    cols = np.where(np.any(non_white, axis=0))[0]
    print(f'{name}: X={cols[0]}..{cols[-1]} (w={cols[-1]-cols[0]}), Y={rows[0]}..{rows[-1]} (h={rows[-1]-rows[0]})')
