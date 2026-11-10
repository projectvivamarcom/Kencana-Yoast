from PIL import Image
import numpy as np

im = Image.open('frontend/website/public/assets/img/detil-produk-genteng-cakra.webp')
c1 = im.crop((0, 0, 1042, 819))
c2 = im.crop((1088, 0, 1088 + 832, 395))
c3 = im.crop((1088, 420, 1088 + 832, 420 + 395))

# C1 render: exclude bottom text (Y > 550)
arr1 = np.array(c1)
mask1 = np.any(arr1[:550, :, :3] < 240, axis=2) & (arr1[:550, :, 3] > 0)
r1 = np.where(np.any(mask1, axis=1))[0]
c1_x = np.where(np.any(mask1, axis=0))[0]
print(f'Cakra C1 render: X={c1_x[0]}..{c1_x[-1]}, Y={r1[0]}..{r1[-1]}')

# C2: text is at X=150..450, Y=80..140. Where is render?
arr2 = np.array(c2)
# Let's see non-white pixels in C2
for y in range(0, 390, 40):
    c = np.where(np.any(arr2[y:y+40, :, :3] < 240, axis=2))[1]
    if len(c) > 0:
        print(f'C2 Y={y}..{y+40}: X min={c.min()}, X max={c.max()}')

# C3: text is at X=50..300, Y=190..270. Where is render?
arr3 = np.array(c3)
for y in range(0, 390, 40):
    c = np.where(np.any(arr3[y:y+40, :, :3] < 240, axis=2))[1]
    if len(c) > 0:
        print(f'C3 Y={y}..{y+40}: X min={c.min()}, X max={c.max()}')
