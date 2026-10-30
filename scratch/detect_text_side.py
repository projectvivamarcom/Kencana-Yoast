import os
from PIL import Image

crops_dir = 'scratch/banner_crops'

# Let's inspect each crop in banner_crops
# The image height in crop is ~538px, width ~1350px.
# Text is either on the left (x: 130..570, y: 150..350)
# or on the right (x: 760..1200, y: 150..350).
# Let's check both regions for every single banner crop!

files = sorted(os.listdir(crops_dir))

for f in files:
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(crops_dir, f)).convert('RGB')
    w, h = im.size
    
    # Let's look at the left text area (x: 150..550, y: 180..320)
    # and right text area (x: 800..1200, y: 180..320)
    # To detect where the text is, we find pixels that are near-white (r>230, g>230, b>230)
    
    left_white = 0
    right_white = 0
    for y in range(150, min(350, h), 4):
        for x in range(130, 570, 4):
            p = im.getpixel((x, y))
            if p[0] > 230 and p[1] > 230 and p[2] > 230:
                left_white += 1
        for x in range(760, min(1200, w), 4):
            p = im.getpixel((x, y))
            if p[0] > 230 and p[1] > 230 and p[2] > 230:
                right_white += 1
                
    curr_side = "LEFT" if left_white > right_white else "RIGHT"
    
    # Now, let's analyze the background under the text and on the opposite side
    # For the text area, find the rightmost white pixel if LEFT, or leftmost white pixel if RIGHT
    if curr_side == "LEFT":
        text_xs = []
        for y in range(150, min(350, h), 2):
            for x in range(130, 700, 2):
                p = im.getpixel((x, y))
                if p[0] > 230 and p[1] > 230 and p[2] > 230:
                    text_xs.append(x)
        max_text_x = max(text_xs) if text_xs else 570
        print(f"{f:<55} | TEXT ON {curr_side:<5} (ends at x={max_text_x})")
    else:
        text_xs = []
        for y in range(150, min(350, h), 2):
            for x in range(650, min(1250, w), 2):
                p = im.getpixel((x, y))
                if p[0] > 230 and p[1] > 230 and p[2] > 230:
                    text_xs.append(x)
        min_text_x = min(text_xs) if text_xs else 760
        print(f"{f:<55} | TEXT ON {curr_side:<5} (starts at x={min_text_x})")

