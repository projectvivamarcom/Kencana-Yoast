import os
from PIL import Image

src_dir = 'frontend/website/public/assets/roofing-walling/aksesoris'
products = [
    ('nok-cropping', 'Nok Cropping'),
    ('nok-genteng', 'Nok Genteng'),
    ('nok-bulat', 'Nok Bulat'),
    ('nok-standart', 'Nok Atap Standart'),
    ('atap-lengkung', 'Nok Atap Lengkung'),
    ('nok-spc', 'Nok SPC'),
    ('turbin-ventilator', 'Turbin Ventilator')
]

# We will generate:
# Card 1: 1000 x 560
# Card 2 & 3: 800 x 360
os.makedirs('scratch/standard_aksesoris_cards', exist_ok=True)

for p_key, p_name in products:
    print(f'\n--- {p_name} ---')
    for c_num in [1, 2, 3]:
        name = f'{p_key}-showcase-card{c_num}'
        src_png = os.path.join(src_dir, f'{name}.png')
        im = Image.open(src_png)
        
        target_w = 1000 if c_num == 1 else 800
        target_h = 560 if c_num == 1 else 360
        
        canvas = Image.new('RGB', (target_w, target_h), (255, 255, 255))
        
        # We want comfortable margin:
        # Card 1: max width 880, max height 440
        # Card 2 & 3: max width 720, max height 280
        max_w = int(target_w * 0.88)
        max_h = int(target_h * 0.80)
        
        # However, for wide aspect ratio items (like horizontal ridges), we allow filling width up to 92%
        if im.width / im.height > 2.5:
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
            
        out_p = f'scratch/standard_aksesoris_cards/{name}.png'
        canvas.save(out_p)
        print(f'Card {c_num}: {name} -> Canvas {target_w}x{target_h}, Obj {new_w}x{new_h}, Pos ({x},{y})')
