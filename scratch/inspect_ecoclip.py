from PIL import Image
import numpy as np

im = Image.open('frontend/website/public/assets/roofing-walling/atap/detil-produk-ecoclip.webp')
c1 = im.crop((0, 0, 1042, 809))
c2 = im.crop((1088, 0, 1088 + 832, 390))
c3 = im.crop((1088, 419, 1088 + 832, 419 + 390))

arr1 = np.array(c1)
mask1 = np.any(arr1[:, :, :3] < 240, axis=2) & (arr1[:, :, 3] > 0)
mask1[550:, :] = False
r1 = np.where(np.any(mask1, axis=1))[0]
c1_x = np.where(np.any(mask1, axis=0))[0]
print(f'Ecoclip C1: X={c1_x[0]}..{c1_x[-1]}, Y={r1[0]}..{r1[-1]}')

arr2 = np.array(c2)
mask2 = np.any(arr2[:, :, :3] < 240, axis=2) & (arr2[:, :, 3] > 0)
r2 = np.where(np.any(mask2, axis=1))[0]
c2_x = np.where(np.any(mask2, axis=0))[0]
print(f'Ecoclip C2 all: X={c2_x[0]}..{c2_x[-1]}, Y={r2[0]}..{r2[-1]}')

arr3 = np.array(c3)
mask3 = np.any(arr3[:, :, :3] < 240, axis=2) & (arr3[:, :, 3] > 0)
r3 = np.where(np.any(mask3, axis=1))[0]
c3_x = np.where(np.any(mask3, axis=0))[0]
print(f'Ecoclip C3 all: X={c3_x[0]}..{c3_x[-1]}, Y={r3[0]}..{r3[-1]}')
