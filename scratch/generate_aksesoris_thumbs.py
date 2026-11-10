import os
from PIL import Image, ImageOps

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

os.makedirs('scratch/aksesoris_thumbs', exist_ok=True)

for p_key, p_name in products:
    for c_num in [1, 2, 3]:
        name = f'{p_key}-showcase-card{c_num}.png'
        p = os.path.join(src_dir, name)
        if os.path.exists(p):
            im = Image.open(p)
            # Create a white canvas thumbnail
            thumb_w = 400 if c_num == 1 else 320
            thumb_h = 224 if c_num == 1 else 144
            canvas = Image.new('RGB', (thumb_w, thumb_h), (255, 255, 255))
            
            # calculate scaling to fit comfortably within 85% of canvas
            max_w = int(thumb_w * 0.88)
            max_h = int(thumb_h * 0.85)
            
            ratio = min(max_w / im.width, max_h / im.height)
            new_w = max(1, int(im.width * ratio))
            new_h = max(1, int(im.height * ratio))
            
            resized = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
            x = (thumb_w - new_w) // 2
            y = (thumb_h - new_h) // 2
            
            if resized.mode == 'RGBA':
                canvas.paste(resized, (x, y), resized)
            else:
                canvas.paste(resized, (x, y))
                
            out_p = f'scratch/aksesoris_thumbs/{p_key}_c{c_num}.png'
            canvas.save(out_p)
            print(f'Saved {out_p} (orig: {im.size}, fit: {new_w}x{new_h})')
