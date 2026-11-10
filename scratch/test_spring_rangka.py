import os
from PIL import Image

src_cards = [
    # 1. Spring Clip
    ('spring-clip-detail-cengkraman', 'frontend/website/public/assets/greenhouse/spring-clip-detail-cengkraman.webp', 1),
    ('spring-clip-detail-pemasangan', 'frontend/website/public/assets/greenhouse/spring-clip-detail-pemasangan.webp', 2),
    ('spring-clip-detail-tahan-karat', 'frontend/website/public/assets/greenhouse/spring-clip-detail-tahan-karat.webp', 3),
    # 2. Kanal C
    ('showcase-kanal-c-kokoh', 'frontend/website/public/assets/struktural/showcase-kanal-c-kokoh.webp', 1),
    ('showcase-kanal-c-az100', 'frontend/website/public/assets/struktural/showcase-kanal-c-az100.webp', 2),
    ('showcase-kanal-c-tahan-karat', 'frontend/website/public/assets/struktural/showcase-kanal-c-tahan-karat.webp', 3),
    # 3. Reng
    ('showcase-reng-tak-merosot', 'frontend/website/public/assets/struktural/showcase-reng-tak-merosot.webp', 1),
    ('showcase-reng-az100', 'frontend/website/public/assets/struktural/showcase-reng-az100.webp', 2),
    ('showcase-reng-tahan-karat', 'frontend/website/public/assets/struktural/showcase-reng-tahan-karat.webp', 3)
]

os.makedirs('scratch/standard_spring_rangka', exist_ok=True)

for name, src_p, c_num in src_cards:
    im = Image.open(src_p)
    target_w = 1000 if c_num == 1 else 800
    target_h = 560 if c_num == 1 else 360
    
    canvas = Image.new('RGB', (target_w, target_h), (255, 255, 255))
    
    max_w = int(target_w * 0.88)
    max_h = int(target_h * 0.82)
    
    if im.width / im.height > 2.0:
        max_w = int(target_w * 0.92)
        
    ratio = min(max_w / im.width, max_h / im.height)
    new_w = max(1, int(im.width * ratio))
    new_h = max(1, int(im.height * ratio))
    
    resized = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
    x = (target_w - new_w) // 2
    y = (target_h - new_h) // 2
    
    if resized.mode == 'RGBA':
        canvas.paste(resized, (x, y), resized)
    else:
        canvas.paste(resized, (x, y))
        
    out_p = f'scratch/standard_spring_rangka/{name}.png'
    canvas.save(out_p)
    print(f'{name:32} -> Canvas {target_w}x{target_h}, Obj {new_w}x{new_h}, Pos ({x},{y})')
