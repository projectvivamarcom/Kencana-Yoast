import os
from PIL import Image

verified_dir = 'scratch/verified_banners'
files = [f for f in os.listdir(verified_dir) if f.endswith('.png')]

print(f"{'PAGE':<50} | {'TEXT SIDE':<9} | {'TEXT RANGE':<15} | {'PRODUCT BOUNDS':<18} | {'STATUS'}")
print("-" * 110)

for f in sorted(files):
    page = f.replace('.png', '')
    path = os.path.join(verified_dir, f)
    im = Image.open(path).convert('RGB')
    w, h = im.size
    
    # We want to inspect the banner region in this full viewport screenshot.
    # Text is white/light (> 220). Find where the text is located.
    text_pts = []
    for y in range(150, h - 100, 2):
        for x in range(50, w - 50, 2):
            p = im.getpixel((x, y))
            if p[0] > 220 and p[1] > 220 and p[2] > 220:
                text_pts.append((x, y))
                
    if not text_pts:
        print(f"{page:<50} | UNKNOWN   | No text detected")
        continue
        
    min_tx = min(pt[0] for pt in text_pts)
    max_tx = max(pt[0] for pt in text_pts)
    min_ty = min(pt[1] for pt in text_pts)
    max_ty = max(pt[1] for pt in text_pts)
    
    side = "LEFT" if min_tx < 400 else "RIGHT"
    
    # Check background color around the text
    # If text is on LEFT, sample far left (x=20)
    # If text is on RIGHT, sample far right (x=w-20)
    ref_x = 20 if side == "LEFT" else w - 20
    bg_samples = [im.getpixel((ref_x, y)) for y in range(min_ty, max_ty, 5)]
    avg_bg = (
        sum(p[0] for p in bg_samples) // len(bg_samples),
        sum(p[1] for p in bg_samples) // len(bg_samples),
        sum(p[2] for p in bg_samples) // len(bg_samples)
    )
    
    # Find where the 3D product object starts in the banner height range
    obj_xs = []
    if side == "LEFT":
        # Product is to the right of text. Search from max_tx towards right edge
        for x in range(max_tx, w - 30, 4):
            diffs = []
            for y in range(min_ty - 30, max_ty + 30, 8):
                if 0 <= y < h:
                    p = im.getpixel((x, y))
                    # Ignore pure white text / highlight
                    if p[0] > 230 and p[1] > 230 and p[2] > 230:
                        continue
                    d = max(abs(p[0] - avg_bg[0]), abs(p[1] - avg_bg[1]), abs(p[2] - avg_bg[2]))
                    diffs.append(d)
            if diffs and (sum(diffs) / len(diffs)) > 25:
                obj_xs.append(x)
                break
        obj_boundary = obj_xs[0] if obj_xs else w
        gap = obj_boundary - max_tx
        status = f"CLEAR (Gap: {gap}px)" if gap > 30 else f"TIGHT (Gap: {gap}px)"
        print(f"{page:<50} | {side:<9} | {min_tx:4d}..{max_tx:4d} px | obj starts {obj_boundary:4d} px | {status}")
    else: # RIGHT
        # Product is to the left of text. Search from min_tx towards left edge
        for x in range(min_tx, 30, -4):
            diffs = []
            for y in range(min_ty - 30, max_ty + 30, 8):
                if 0 <= y < h:
                    p = im.getpixel((x, y))
                    if p[0] > 230 and p[1] > 230 and p[2] > 230:
                        continue
                    d = max(abs(p[0] - avg_bg[0]), abs(p[1] - avg_bg[1]), abs(p[2] - avg_bg[2]))
                    diffs.append(d)
            if diffs and (sum(diffs) / len(diffs)) > 25:
                obj_xs.append(x)
                break
        obj_boundary = obj_xs[0] if obj_xs else 0
        gap = min_tx - obj_boundary
        status = f"CLEAR (Gap: {gap}px)" if gap > 30 else f"TIGHT (Gap: {gap}px)"
        print(f"{page:<50} | {side:<9} | {min_tx:4d}..{max_tx:4d} px | obj ends   {obj_boundary:4d} px | {status}")

