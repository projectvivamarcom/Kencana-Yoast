import os
from PIL import Image

exact_dir = 'scratch/exact_banners'
files = [f for f in os.listdir(exact_dir) if f.endswith('.png')]

# Let's inspect each screenshot in exact_banners
# The screenshot is the exact technical banner element!
# In each banner:
# Width is 1335..1350, Height is 760
# Let's check the text region:
# If text is on the left: x: 130..570, y: 250..450
# If text is on the right: x: 766..1206, y: 250..450
# Let's check if the text overlaps with the non-background image (the product)!

print(f"Total banners in {exact_dir}: {len(files)}")

# Let's save a composite or check specific ones
for f in sorted(files):
    p = os.path.join(exact_dir, f)
    im = Image.open(p).convert('RGB')
    w, h = im.size
    print(f"{f}: {w}x{h}")

