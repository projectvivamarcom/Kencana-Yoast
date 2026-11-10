from PIL import Image
import numpy as np

kr3_full = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')
c3 = kr3_full.crop((1088, 419, 1088 + 832, 419 + 390))

# The text "Daya alir optimal" in C3:
# Let's see the text bbox exactly:
arr = np.array(c3)
# In C3, text is in the lower left/middle:
# Let's inspect rows around 240..280
for y in range(240, 280, 5):
    non_white = np.sum(arr[y:y+5, :350, :3] < 240)
    print(f'Y={y}..{y+5}: non-white pixels={non_white}')
