from PIL import Image

kr3_full = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')
c3 = kr3_full.crop((1088, 419, 1088 + 832, 419 + 390))

# Let's see the entire c3 image by saving it
c3.save('scratch/c3_original.png')
# Mask out the text area specifically:
# Text is around X=50..300, Y=265..310
c3_clean = c3.copy()
# Let's paint the text area white
from PIL import ImageDraw
draw = ImageDraw.Draw(c3_clean)
draw.rectangle([50, 265, 300, 310], fill=(255, 255, 255))
c3_clean.save('scratch/c3_cleaned_mask.png')
print('Saved c3_cleaned_mask.png')
