import os
from PIL import Image

cards_spec = [
    # --- KANALUM ---
    {
        'key': 'kanalum',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-kanalum-kokoh.png',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-kanalum-az100.png',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-kanalum-tahan-karat.png',
        'c1_name': 'showcase-kanalum-kokoh',
        'c2_name': 'showcase-kanalum-az100',
        'c3_name': 'showcase-kanalum-tahan-karat',
    },
    # --- CNP BAJA HITAM ---
    {
        'key': 'cnp-baja',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-cnp-baja-lubang-trekstang.png',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-cnp-baja-beban-berat.png',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-cnp-baja-profil-c.png',
        'c1_name': 'showcase-cnp-baja-lubang-trekstang',
        'c2_name': 'showcase-cnp-baja-beban-berat',
        'c3_name': 'showcase-cnp-baja-profil-c',
    },
    # --- METAL STUD ---
    {
        'key': 'metal-stud',
        'c1_src': 'frontend/website/public/assets/struktural/part-metal-stud-tahanapi.png',
        'c2_src': 'frontend/website/public/assets/struktural/part-metal-stud-jalurkabel.png',
        'c3_src': 'frontend/website/public/assets/struktural/part-metal-stud-ringan.png',
        'c1_name': 'part-metal-stud-tahanapi',
        'c2_name': 'part-metal-stud-jalurkabel',
        'c3_name': 'part-metal-stud-ringan',
    },
    # --- U-RUNNER ---
    {
        'key': 'u-runner',
        'c1_src': 'frontend/website/public/assets/struktural/part-u-runner-dudukan.png',
        'c2_src': 'frontend/website/public/assets/struktural/part-u-runner-tahanapi.png',
        'c3_src': 'frontend/website/public/assets/struktural/part-u-runner-ringan.png',
        'c1_name': 'part-u-runner-dudukan',
        'c2_name': 'part-u-runner-tahanapi',
        'c3_name': 'part-u-runner-ringan',
    }
]

out_dir = 'scratch/standard_baja_partisi'
os.makedirs(out_dir, exist_ok=True)

def fit_on_white_canvas(src_path, target_size, pad_ratio=0.88):
    target_w, target_h = target_size
    img = Image.open(src_path).convert('RGBA')
    
    # Get alpha bounding box
    bbox = img.getbbox()
    if bbox:
        img_cropped = img.crop(bbox)
    else:
        img_cropped = img
        
    cw, ch = img_cropped.size
    max_w = int(target_w * pad_ratio)
    max_h = int(target_h * pad_ratio)
    
    scale = min(max_w / cw, max_h / ch)
    new_w = int(cw * scale)
    new_h = int(ch * scale)
    
    resized = img_cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    # Create pure white RGB canvas
    canvas = Image.new('RGB', (target_w, target_h), (255, 255, 255))
    paste_x = (target_w - new_w) // 2
    paste_y = (target_h - new_h) // 2
    
    # Paste with alpha mask
    canvas.paste(resized, (paste_x, paste_y), resized)
    return canvas

print("Generating 12 standardized cards...")
for p in cards_spec:
    key = p['key']
    # Card 1: 1000 x 560
    c1 = fit_on_white_canvas(p['c1_src'], (1000, 560), pad_ratio=0.88)
    c1_path_png = os.path.join(out_dir, f"{p['c1_name']}.png")
    c1_path_webp = os.path.join(out_dir, f"{p['c1_name']}.webp")
    c1.save(c1_path_png, 'PNG', optimize=True)
    c1.save(c1_path_webp, 'WEBP', quality=95)
    print(f"Card 1: {c1_path_png} (1000x560)")
    
    # Card 2: 800 x 360
    c2 = fit_on_white_canvas(p['c2_src'], (800, 360), pad_ratio=0.86)
    c2_path_png = os.path.join(out_dir, f"{p['c2_name']}.png")
    c2_path_webp = os.path.join(out_dir, f"{p['c2_name']}.webp")
    c2.save(c2_path_png, 'PNG', optimize=True)
    c2.save(c2_path_webp, 'WEBP', quality=95)
    print(f"Card 2: {c2_path_png} (800x360)")
    
    # Card 3: 800 x 360
    c3 = fit_on_white_canvas(p['c3_src'], (800, 360), pad_ratio=0.86)
    c3_path_png = os.path.join(out_dir, f"{p['c3_name']}.png")
    c3_path_webp = os.path.join(out_dir, f"{p['c3_name']}.webp")
    c3.save(c3_path_png, 'PNG', optimize=True)
    c3.save(c3_path_webp, 'WEBP', quality=95)
    print(f"Card 3: {c3_path_png} (800x360)")

print("All 12 cards successfully created!")
