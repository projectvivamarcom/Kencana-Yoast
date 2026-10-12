import os
from PIL import Image

def process_image(src_path, crop_rect, bg_thresh=242, pad=16, upscale=1.0):
    src = Image.open(src_path).convert('RGBA')
    crop = src.crop(crop_rect)
    w, h = crop.size
    
    # Flood fill from perimeter
    perimeter = []
    for x in range(w):
        perimeter.append((x, 0))
        perimeter.append((x, h - 1))
    for y in range(h):
        perimeter.append((0, y))
        perimeter.append((w - 1, y))
        
    visited = set()
    queue = []
    for pt in perimeter:
        p = crop.getpixel(pt)
        if p[3] == 0 or min(p[:3]) >= bg_thresh:
            visited.add(pt)
            queue.append(pt)
            
    while queue:
        cx, cy = queue.pop(0)
        for nx, ny in [(cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)]:
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in visited:
                p = crop.getpixel((nx, ny))
                if p[3] == 0 or min(p[:3]) >= bg_thresh:
                    visited.add((nx, ny))
                    queue.append((nx, ny))
                    
    # Foreground pixels
    fg_pts = [(x, y) for y in range(h) for x in range(w) if (x, y) not in visited]
    min_x = min(p[0] for p in fg_pts)
    max_x = max(p[0] for p in fg_pts)
    min_y = min(p[1] for p in fg_pts)
    max_y = max(p[1] for p in fg_pts)
    
    out_w = (max_x - min_x + 1) + pad * 2
    out_h = (max_y - min_y + 1) + pad * 2
    out = Image.new('RGBA', (out_w, out_h), (0, 0, 0, 0))
    
    for y in range(min_y, max_y + 1):
        for x in range(min_x, max_x + 1):
            if (x, y) in visited:
                continue
            r, g, b, a = crop.getpixel((x, y))
            out_x = x - min_x + pad
            out_y = y - min_y + pad
            
            # Check if boundary
            is_boundary = any((nx, ny) in visited for nx, ny in [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)] if 0 <= nx < w and 0 <= ny < h)
            bright = max(r, g, b)
            
            if is_boundary and bright >= 225:
                # Anti-alias feathering and unmultiply white
                alpha_factor = max(0.1, min(1.0, (255.0 - bright) / 45.0))
                new_a = int(255 * alpha_factor)
                new_r = max(0, min(255, int((r - 255.0 * (1.0 - alpha_factor)) / alpha_factor)))
                new_g = max(0, min(255, int((g - 255.0 * (1.0 - alpha_factor)) / alpha_factor)))
                new_b = max(0, min(255, int((b - 255.0 * (1.0 - alpha_factor)) / alpha_factor)))
                out.putpixel((out_x, out_y), (new_r, new_g, new_b, new_a))
            else:
                out.putpixel((out_x, out_y), (r, g, b, 255))
                
    if upscale > 1.0:
        new_size = (int(out_w * upscale), int(out_h * upscale))
        out = out.resize(new_size, Image.Resampling.LANCZOS)
        
    return out

def main():
    base_dir = 'frontend/website/public/assets/struktural'
    
    print('Generating transparent & proportional showcase images...')
    # 1. Tahan Api (Large card left)
    im1 = process_image(os.path.join(base_dir, 'anatomy-u-runner-ringan.png'), (0, 0, 445, 295), pad=6, upscale=1.3)
    path1 = os.path.join(base_dir, 'part-u-runner-tahanapi.png')
    im1.save(path1, 'PNG', optimize=True)
    print(f'Saved {path1} -> size {im1.size}')
    
    # 2. Ringan & Praktis (Top right card)
    im2 = process_image(os.path.join(base_dir, 'anatomy-u-runner-ringan.png'), (850, 0, 1080, 160), pad=6, upscale=2.4)
    path2 = os.path.join(base_dir, 'part-u-runner-ringan.png')
    im2.save(path2, 'PNG', optimize=True)
    print(f'Saved {path2} -> size {im2.size}')
    
    # 3. Dudukan Tiang (Bottom right card)
    im3 = process_image(os.path.join(base_dir, 'anatomy-u-runner-tahan-api.png'), (350, 135, 730, 360), pad=6, upscale=1.5)
    path3 = os.path.join(base_dir, 'part-u-runner-dudukan.png')
    im3.save(path3, 'PNG', optimize=True)
    print(f'Saved {path3} -> size {im3.size}')
    
    print('All images generated successfully!')

if __name__ == '__main__':
    main()
