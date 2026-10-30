from PIL import Image
import os

im = Image.open('scratch/screenshots/detail-produk-dekoratif-para-para.png')
print(f"Screenshot size: {im.size}")

# Let's crop the banner area around y=200 to y=600
# and check horizontal columns
# In the banner, the text was at x=130..570, y=280..380
# The product was at x > 470
# Let's inspect pixel values across y=300 from x=0 to 1366 with step 50
print("Sample RGB at y=300 across width:")
for x in range(0, 1366, 100):
    print(f"x={x}: {im.getpixel((x, 300))}")

