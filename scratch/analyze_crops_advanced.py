import os
from PIL import Image

crops_dir = 'scratch/banner_crops'

# Let's inspect each banner crop to see:
# 1. Where the text is located (bounding box of text)
# 2. What the background looks like directly behind the text vs the rest of the image
# 3. Where the main subject/product is in the banner (left, center, right, full)

files = sorted([f for f in os.listdir(crops_dir) if f.endswith('.png')])

for f in files:
    im = Image.open(os.path.join(crops_dir, f)).convert('RGB')
    w, h = im.size
    
    # Sample text on left (x: 120-600) vs right (x: 750-1250)
    # Bright white text pixels: r > 220, g > 220, b > 220
    left_text_pixels = []
    right_text_pixels = []
    for y in range(120, h - 80, 2):
        for x in range(120, 600, 2):
            p = im.getpixel((x, y))
            if p[0] > 220 and p[1] > 220 and p[2] > 220:
                left_text_pixels.append((x, y))
        for x in range(750, min(1250, w), 2):
            p = im.getpixel((x, y))
            if p[0] > 220 and p[1] > 220 and p[2] > 220:
                right_text_pixels.append((x, y))
                
    has_left = len(left_text_pixels) > 20
    has_right = len(right_text_pixels) > 20
    
    # Text bounds
    if has_left:
        t_min_x = min(p[0] for p in left_text_pixels)
        t_max_x = max(p[0] for p in left_text_pixels)
        t_side = "LEFT"
    elif has_right:
        t_min_x = min(p[0] for p in right_text_pixels)
        t_max_x = max(p[0] for p in right_text_pixels)
        t_side = "RIGHT"
    else:
        t_min_x, t_max_x = 0, 0
        t_side = "NONE"
        
    # Now, where is the product in this banner?
    # Let's measure color complexity / darkness across 4 quarters of the image:
    # Q1: 0..25%, Q2: 25%..50%, Q3: 50%..75%, Q4: 75%..100%
    # In each quarter, compute standard deviation of grayscale pixels
    q_stds = []
    for q in range(4):
        x_start = int(w * q / 4)
        x_end = int(w * (q + 1) / 4)
        pixels = []
        for y in range(100, h - 50, 4):
            for x in range(x_start, x_end, 4):
                # exclude white text pixels
                p = im.getpixel((x, y))
                if not (p[0] > 215 and p[1] > 215 and p[2] > 215):
                    gray = p[0]*0.299 + p[1]*0.587 + p[2]*0.114
                    pixels.append(gray)
        if pixels:
            mean = sum(pixels) / len(pixels)
            std = (sum((p - mean)**2 for p in pixels) / len(pixels)) ** 0.5
            q_stds.append(round(std, 1))
        else:
            q_stds.append(0.0)
            
    # If text is on LEFT (Q1, Q2): if Q2 has high std (>30), product extends into center/left!
    # If text is on RIGHT (Q3, Q4): if Q3 has high std (>30), product extends into center/right!
    status = "OK"
    if t_side == "LEFT" and q_stds[1] > 25:
        status = f"COLLISION_RISK (Text reaches {t_max_x}px, Q2 std={q_stds[1]})"
    elif t_side == "RIGHT" and q_stds[2] > 25:
        status = f"COLLISION_RISK (Text starts at {t_min_x}px, Q3 std={q_stds[2]})"
    elif t_side == "LEFT" and q_stds[0] > 30 and q_stds[3] < 20:
        status = f"WRONG_SIDE! Product is on left (Q1={q_stds[0]}, Q4={q_stds[3]}), text should be on RIGHT!"
    elif t_side == "RIGHT" and q_stds[3] > 30 and q_stds[0] < 20:
        status = f"WRONG_SIDE! Product is on right (Q4={q_stds[3]}, Q1={q_stds[0]}), text should be on LEFT!"
        
    print(f"{f:<55} | Text: {t_side:<5} ({t_min_x}-{t_max_x}) | Stds: {q_stds} | {status}")

