import os
import json
from PIL import Image

with open('scratch/exact_meta.json', 'r', encoding='utf-8') as fp:
    meta = json.load(fp)

exact_dir = 'scratch/exact_banners'

print(f"{'PAGE':<50} | {'TEXT SIDE':<9} | {'TEXT RANGE':<15} | {'PRODUCT RANGE':<18} | {'COLLISION'}")
print("-" * 115)

for item in meta:
    page = item.get('page')
    ss_path = os.path.join(exact_dir, f"{page}.png")
    if not os.path.exists(ss_path): continue
    
    im = Image.open(ss_path).convert('RGB')
    w, h = im.size
    
    # Text position
    h2 = item.get('h2Rect')
    if not h2: continue
    tx0 = h2['x']
    tx1 = h2['x'] + h2['w']
    side = "LEFT" if tx0 < 400 else "RIGHT"
    
    # Find where the background image object is in this 1335x760 banner
    # In the banner, sample rows at y = 250, 320, 380, 450
    # The clean background is usually near the left edge (x=30) for left text,
    # or near right edge (x=w-30) for right text.
    bg_l = im.getpixel((20, h // 2))
    bg_r = im.getpixel((w - 20, h // 2))
    
    # Scan from x=0 to w to find where pixels differ from bg_l or bg_r
    # We ignore white pixels (which are the text itself!)
    obj_xs = []
    for x in range(10, w - 10, 5):
        diffs = []
        for y in range(250, 480, 10):
            p = im.getpixel((x, y))
            # ignore text pixels
            if p[0] > 210 and p[1] > 210 and p[2] > 210:
                continue
            # diff against background
            # If side is left, compare against bg_l; if side is right, compare against bg_r
            ref = bg_l if side == "LEFT" else bg_r
            d = max(abs(p[0] - ref[0]), abs(p[1] - ref[1]), abs(p[2] - ref[2]))
            diffs.append(d)
        if diffs and (sum(diffs) / len(diffs)) > 30:
            obj_xs.append(x)
            
    if obj_xs:
        min_obj = min(obj_xs)
        max_obj = max(obj_xs)
    else:
        min_obj, max_obj = 0, 0
        
    collision = "NO"
    detail = ""
    if side == "LEFT":
        # Text is tx0..tx1. Does min_obj start before tx1?
        if min_obj > 0 and min_obj < tx1:
            collision = "YES"
            detail = f"Text reaches {tx1}px, but product starts at {min_obj}px! (Overlap: {tx1 - min_obj}px)"
        elif min_obj == 0:
            collision = "MAYBE"
            detail = "Could not detect distinct background"
    else: # RIGHT
        # Text is tx0..tx1. Does max_obj end after tx0?
        if max_obj > 0 and max_obj > tx0:
            collision = "YES"
            detail = f"Product reaches {max_obj}px, but text starts at {tx0}px! (Overlap: {max_obj - tx0}px)"
            
    print(f"{page:<50} | {side:<9} | {tx0:4d}..{tx1:4d} px | {min_obj:4d}..{max_obj:4d} px | {collision:<5} {detail}")


