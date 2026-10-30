from PIL import Image

for name in ['pintu-ruangan', 'talang', 'green-house']:
    path = f'scratch/user_{name}_fixed.png'
    im = Image.open(path).convert('RGB')
    w, h = im.size
    print(f"=== {name.upper()} ({w}x{h}) ===")
    
    # Find text coordinates (white / very light pixels in the main viewport area)
    text_pts = []
    for y in range(100, h - 50, 2):
        for x in range(50, w - 50, 2):
            p = im.getpixel((x, y))
            if p[0] > 225 and p[1] > 225 and p[2] > 225:
                text_pts.append((x, y))
                
    if text_pts:
        min_x = min(pt[0] for pt in text_pts)
        max_x = max(pt[0] for pt in text_pts)
        min_y = min(pt[1] for pt in text_pts)
        max_y = max(pt[1] for pt in text_pts)
        print(f"Text bounding box: x={min_x}..{max_x} ({max_x - min_x}px wide), y={min_y}..{max_y} ({max_y - min_y}px high)")
    else:
        print("No text detected")
        
    # Crop the banner section
    crop = im.crop((0, 100, w, 650))
    crop.save(f"scratch/crop_{name}_verified.png")
    print(f"Saved scratch/crop_{name}_verified.png")

