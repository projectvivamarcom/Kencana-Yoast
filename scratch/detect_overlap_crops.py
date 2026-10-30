import os
from PIL import Image

crops_dir = 'scratch/banner_crops'

# Let's inspect each screenshot crop
# Width is 1350, Height is ~538
# In the banner, if align == 'left':
# The text starts around x = 120-130 and ends around x = 450-570, y is around 200..320.
# The button is below it around x = 120-300, y = 330..370.
# Let's inspect the area from x = 380 to 650 (the right edge of the text) to see if there is product!
# If there is product, it has edges / non-uniform color / differs from the background at x=50, y=250.

results = []

for f in sorted(os.listdir(crops_dir)):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join(crops_dir, f)).convert('RGB')
    w, h = im.size
    
    # Check if text is on left or right
    # sample white text pixels
    left_count = 0
    right_count = 0
    for y in range(180, min(350, h), 3):
        for x in range(120, 580, 3):
            p = im.getpixel((x, y))
            if p[0] > 220 and p[1] > 220 and p[2] > 220:
                left_count += 1
        for x in range(760, min(1220, w), 3):
            p = im.getpixel((x, y))
            if p[0] > 220 and p[1] > 220 and p[2] > 220:
                right_count += 1
                
    align = "left" if left_count >= right_count else "right"
    
    # Now find the exact bounding box of the white text
    text_xs = []
    text_ys = []
    if align == "left":
        scan_x_range = range(110, 650)
    else:
        scan_x_range = range(700, 1250)
        
    for y in range(150, min(380, h), 2):
        for x in scan_x_range:
            p = im.getpixel((x, y))
            if p[0] > 220 and p[1] > 220 and p[2] > 220:
                text_xs.append(x)
                text_ys.append(y)
                
    if not text_xs:
        min_tx, max_tx, min_ty, max_ty = (0, 0, 0, 0)
    else:
        min_tx = min(text_xs)
        max_tx = max(text_xs)
        min_ty = min(text_ys)
        max_ty = max(text_ys)
        
    # Also find button bounding box (usually white background button, or text with Chevron)
    # Let's check under the text (y: max_ty .. max_ty + 80)
    btn_xs = []
    for y in range(max_ty, min(max_ty + 80, h), 2):
        for x in (range(110, 650) if align == "left" else range(700, 1250)):
            p = im.getpixel((x, y))
            # Button is either white (r>230, g>230, b>230) or red
            if p[0] > 230 and p[1] > 230 and p[2] > 230:
                btn_xs.append(x)
    max_btn_x = max(btn_xs) if btn_xs else max_tx
    min_btn_x = min(btn_xs) if btn_xs else min_tx
    
    # Now, let's examine if there is an image object overlapping or touching this text/btn area!
    # For align == 'left': check the region from x = max_tx - 80 to max_tx + 100, y = min_ty to max_ty
    # In Para-para: background is beige (165, 146, 132), but slats are dark wood (60, 45, 35) or black (20, 20, 20).
    # Let's sample background color far to the left, e.g. at (x=60, y=min_ty + 20)
    bg_ref = im.getpixel((60, (min_ty + max_ty)//2 if min_ty else 250))
    
    # Check pixels in text bounding box that are NOT text (i.e. not white)
    # How much do they deviate from bg_ref?
    deviations = []
    # Especially near the right side of text (max_tx - 60 .. max_tx)
    if align == "left" and max_tx > 0:
        for y in range(min_ty, max_ty, 4):
            for x in range(max_tx - 60, max_tx + 30, 4):
                p = im.getpixel((x, y))
                # ignore white text
                if p[0] > 210 and p[1] > 210 and p[2] > 210:
                    continue
                diff = max(abs(p[0] - bg_ref[0]), abs(p[1] - bg_ref[1]), abs(p[2] - bg_ref[2]))
                deviations.append(diff)
    elif align == "right" and min_tx > 0:
        # Reference on far right
        bg_ref_r = im.getpixel((w - 60, (min_ty + max_ty)//2 if min_ty else 250))
        for y in range(min_ty, max_ty, 4):
            for x in range(min_tx - 30, min_tx + 60, 4):
                p = im.getpixel((x, y))
                if p[0] > 210 and p[1] > 210 and p[2] > 210:
                    continue
                diff = max(abs(p[0] - bg_ref_r[0]), abs(p[1] - bg_ref_r[1]), abs(p[2] - bg_ref_r[2]))
                deviations.append(diff)
                
    avg_dev = sum(deviations) / len(deviations) if deviations else 0
    max_dev = max(deviations) if deviations else 0
    
    # Also check if the background image itself has an object in this region
    results.append({
        'file': f,
        'align': align,
        'text_x': (min_tx, max_tx),
        'btn_max_x': max_btn_x,
        'btn_min_x': min_btn_x,
        'avg_dev': avg_dev,
        'max_dev': max_dev
    })

print(f"{'FILE':<55} | {'ALIGN':<5} | {'TEXT X':<12} | {'BTN X':<6} | {'DEV':<8}")
print("-" * 95)
for r in results:
    warn = " [OVERLAP!]" if r['max_dev'] > 45 else ""
    print(f"{r['file']:<55} | {r['align']:<5} | {str(r['text_x']):<12} | {r['btn_max_x']:<6} | {r['avg_dev']:4.1f} / {r['max_dev']:3.0f}{warn}")

