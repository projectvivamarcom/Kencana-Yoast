from PIL import Image
import numpy as np

im = Image.open('frontend/website/public/assets/img/detil-produk-kr5.webp')
print('detil-produk-kr5 size:', im.size)

# Component 1 (Card 1): rect=(0, 0, 1042, 809)
c1 = im.crop((0, 0, 1042, 809))
# Component 2 (Card 2): rect=(1088, 0, 1088+832, 390)
c2 = im.crop((1088, 0, 1088 + 832, 390))
# Component 3 (Card 3): rect=(1088, 419, 1088+832, 419+390)
c3 = im.crop((1088, 419, 1088 + 832, 419 + 390))

# Let's inspect where text is in each card
# Card 1 text 'Tampungan area atap efisien' is around Y: 620 to 660, X: 300 to 700
# Inside c1, let's see if the background is pure white
arr1 = np.array(c1)
print('c1 (50, 50):', arr1[50, 50])

# Card 2 text 'Sambungan rapat antibocor' is around X: 500 to 750, Y: 170 to 250
# Inside c2, let's see if the background is pure white
arr2 = np.array(c2)
print('c2 (50, 50):', arr2[50, 50])

# Card 3 text 'Daya alir optimal' is around X: 80 to 350, Y: 260 to 320
# Inside c3, let's see if the background is pure white
arr3 = np.array(c3)
print('c3 (50, 50):', arr3[50, 50])
