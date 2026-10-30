import os
import json
from PIL import Image

with open('scratch/exact_meta.json', 'r', encoding='utf-8') as fp:
    meta = json.load(fp)

print(f"Total meta entries: {len(meta)}")

for item in meta:
    page = item.get('page')
    bg_img = item.get('bgImage', '')
    bg_pos = item.get('bgPos', '')
    h2_rect = item.get('h2Rect')
    text = item.get('h2Text', '')
    
    # Check screenshot
    ss_path = f"scratch/exact_banners/{page}.png"
    if not os.path.exists(ss_path):
        print(f"Missing ss: {page}")
        continue
    
    im = Image.open(ss_path).convert('RGB')
    w, h = im.size
    
    # We want to check if the area behind the text has non-background pixels (product)
    # The text is located at h2_rect: {x, y, w, h}
    # In the screenshot (which is cropped to the section):
    # section x=0, y=0, w=1335..1350, h=760
    # Let's inspect the bounding box of h2 relative to section
    if h2_rect:
        tx = h2_rect['x']
        tw = h2_rect['w']
        side = "LEFT" if tx < 400 else "RIGHT"
        
        # In this banner, let's see: what is the background color?
        # Sample at the extreme opposite corner or extreme edge
        # If text is LEFT (tx=130), sample at (30, h//2)
        # If text is RIGHT (tx=766), sample at (w - 30, h//2)
        if side == "LEFT":
            edge_sample = im.getpixel((30, h // 2))
            # Check near the right edge of the text (x = tx + tw - 80 to tx + tw)
            # Are there pixels that are dark / brown / colored / metallic that differ from edge_sample?
            diffs = []
            for y_samp in range(h2_rect['y'], min(h2_rect['y'] + h2_rect['h'], h), 5):
                # Note: h2_rect['y'] might be relative to viewport or section.
                # Let's check text position in im by scanning for white pixels
                pass
        print(f"{page:<50} | Side: {side:<5} | h2 x={tx:4d}, w={tw:4d} | pos={bg_pos:<15} | text={text[:35]}")


