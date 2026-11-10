from PIL import Image
import numpy as np

kr3_full = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')
c3 = kr3_full.crop((1088, 419, 1088 + 832, 419 + 390))
arr = np.array(c3)

for y in range(210, 250, 5):
    non_white = np.sum(arr[y:y+5, :, :3] < 240)
    print(f'Y={y}..{y+5}: non-white in entire width={non_white}')
