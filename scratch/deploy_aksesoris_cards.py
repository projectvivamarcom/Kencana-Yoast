import os, shutil
from PIL import Image

src_cards_dir = 'scratch/standard_aksesoris_cards'
target_dirs = [
    'frontend/website/public/assets/roofing-walling/aksesoris',
    'frontend/website/.output/public/assets/roofing-walling/aksesoris',
    'frontend/admin/public/assets/roofing-walling/aksesoris',
    'frontend/admin/dist/assets/roofing-walling/aksesoris'
]

valid_dirs = []
for d in target_dirs:
    if os.path.exists(os.path.dirname(d)):
        os.makedirs(d, exist_ok=True)
        valid_dirs.append(d)

print('Target deployment dirs:', valid_dirs)

cards = sorted(os.listdir(src_cards_dir))
for c_file in cards:
    if not c_file.endswith('.png'):
        continue
    base_name = os.path.splitext(c_file)[0]
    src_p = os.path.join(src_cards_dir, c_file)
    im = Image.open(src_p)
    
    for d in valid_dirs:
        png_out = os.path.join(d, f'{base_name}.png')
        webp_out = os.path.join(d, f'{base_name}.webp')
        
        im.save(png_out, 'PNG')
        im.save(webp_out, 'WEBP', quality=95)
        print(f'Deployed {base_name} to {d}')

print('\nAll 21 aksesoris cards deployed successfully!')
