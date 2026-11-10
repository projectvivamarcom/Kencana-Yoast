from PIL import Image
import numpy as np

kr3_full = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')
c3 = kr3_full.crop((1088, 419, 1088 + 832, 419 + 390))

arr = np.array(c3)
# Find pixels between Y=50 and 260
mask = np.any(arr[:260, :, :3] < 240, axis=2) & (arr[:260, :, 3] > 0)
rows = np.where(np.any(mask, axis=1))[0]
cols = np.where(np.any(mask, axis=0))[0]
print(f'Render in C3 without text: X={cols[0]}..{cols[-1]}, Y={rows[0]}..{rows[-1]}')
