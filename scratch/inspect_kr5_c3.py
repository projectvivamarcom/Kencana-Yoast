from PIL import Image
import numpy as np

im = Image.open('frontend/website/public/assets/img/detil-produk-kr5.webp')
c3 = im.crop((1088, 419, 1088 + 832, 419 + 390))
arr3 = np.array(c3)

# Text 'Daya alir optimal' is around X: 50 to 400, Y: 240 to 350
# Let's crop this region to inspect
crop_text = c3.crop((50, 240, 400, 350))
crop_text.save('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/kr5_c3_text_inspect.png')

# Are there non-white pixels other than the text?
# Let's check if the render reaches into this region
print('Saved kr5_c3_text_inspect.png')
