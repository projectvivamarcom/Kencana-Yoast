import os
from PIL import Image

products = [
    # 1. Hollow Plafon
    {
        'key': 'hollow',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-hollow-menopang-beban.png',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-hollow-az100.png',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-hollow-tahan-karat.png',
        'c1_name': 'showcase-hollow-menopang-beban',
        'c2_name': 'showcase-hollow-az100',
        'c3_name': 'showcase-hollow-tahan-karat',
    },
    # 2. Furing System
    {
        'key': 'furing',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-furing-suspensi-klip.png',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-furing-profil.png',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-furing-bracket.png',
        'c1_name': 'showcase-furing-suspensi-klip',
        'c2_name': 'showcase-furing-profil',
        'c3_name': 'showcase-furing-bracket',
    },
    # 3. Wall Angle
    {
        'key': 'wall-angle',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-wall-angle-presisi.png',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-wall-angle-tahan-korosi.png',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-wall-angle-rapi.png',
        'c1_name': 'showcase-wall-angle-presisi',
        'c2_name': 'showcase-wall-angle-tahan-korosi',
        'c3_name': 'showcase-wall-angle-rapi',
    },
    # 4. Shadow Line
    {
        'key': 'shadow-line',
        'c1_src': 'frontend/website/public/assets/struktural/part-shadow-line-efek.png',
        'c2_src': 'frontend/website/public/assets/struktural/part-shadow-line-anti-retak.png',
        'c3_src': 'frontend/website/public/assets/struktural/part-shadow-line-zinium.png',
        'c1_name': 'part-shadow-line-efek',
        'c2_name': 'part-shadow-line-anti-retak',
        'c3_name': 'part-shadow-line-zinium',
    },
    # 5. Ecodeck
    {
        'key': 'ecodeck',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-ecodeck-sirip-pengaku.png',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-ecodeck-plat-zinium.png',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-ecodeck-sambungan-overlap.png',
        'c1_name': 'showcase-ecodeck-sirip-pengaku',
        'c2_name': 'showcase-ecodeck-plat-zinium',
        'c3_name': 'showcase-ecodeck-sambungan-overlap',
    },
    # 6. Ecodeck NT
    {
        'key': 'ecodeck-nt',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-ecodeck-nt-rigid.png',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-ecodeck-nt-praktis.png',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-ecodeck-nt-sambungan-overlap.png',
        'c1_name': 'showcase-ecodeck-nt-rigid',
        'c2_name': 'showcase-ecodeck-nt-praktis',
        'c3_name': 'showcase-ecodeck-nt-sambungan-overlap',
    },
    # 7. KF 620
    {
        'key': 'kf-620',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-kf620-sirip-pengaku.webp',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-kf620-hemat-beton.webp',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-kf620-sambungan-overlap.webp',
        'c1_name': 'showcase-kf620-sirip-pengaku',
        'c2_name': 'showcase-kf620-hemat-beton',
        'c3_name': 'showcase-kf620-sambungan-overlap',
    },
    # 8. End Stop
    {
        'key': 'end-stop',
        'c1_src': 'frontend/website/public/assets/struktural/showcase-endstop-mencegah-luberan.png',
        'c2_src': 'frontend/website/public/assets/struktural/showcase-endstop-hasil-pengecoran.png',
        'c3_src': 'frontend/website/public/assets/struktural/showcase-endstop-material-zinium.png',
        'c1_name': 'showcase-endstop-mencegah-luberan',
        'c2_name': 'showcase-endstop-hasil-pengecoran',
        'c3_name': 'showcase-endstop-material-zinium',
    },
    # 9. Wire Mesh
    {
        'key': 'wire-mesh',
        'c1_src': 'frontend/website/public/assets/struktural/wiremesh-3d.png',
        'c2_src': 'frontend/website/public/assets/struktural/wiremesh-detail-las-presisi.png',
        'c3_src': 'frontend/website/public/assets/struktural/wiremesh-lembaran-siap-pasang.png',
        'c1_name': 'wiremesh-3d',
        'c2_name': 'wiremesh-detail-las-presisi',
        'c3_name': 'wiremesh-lembaran-siap-pasang',
    }
]

out_dir = 'scratch/standard_plafon_decking'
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

print("Generating 27 standardized cards for Plafon & Decking...")
for p in products:
    key = p['key']
    # Card 1: 1000 x 560
    c1 = fit_on_white_canvas(p['c1_src'], (1000, 560), pad_ratio=0.88)
    c1_path_png = os.path.join(out_dir, f"{p['c1_name']}.png")
    c1_path_webp = os.path.join(out_dir, f"{p['c1_name']}.webp")
    c1.save(c1_path_png, 'PNG', optimize=True)
    c1.save(c1_path_webp, 'WEBP', quality=95)
    
    # Card 2: 800 x 360
    c2 = fit_on_white_canvas(p['c2_src'], (800, 360), pad_ratio=0.86)
    c2_path_png = os.path.join(out_dir, f"{p['c2_name']}.png")
    c2_path_webp = os.path.join(out_dir, f"{p['c2_name']}.webp")
    c2.save(c2_path_png, 'PNG', optimize=True)
    c2.save(c2_path_webp, 'WEBP', quality=95)
    
    # Card 3: 800 x 360
    c3 = fit_on_white_canvas(p['c3_src'], (800, 360), pad_ratio=0.86)
    c3_path_png = os.path.join(out_dir, f"{p['c3_name']}.png")
    c3_path_webp = os.path.join(out_dir, f"{p['c3_name']}.webp")
    c3.save(c3_path_png, 'PNG', optimize=True)
    c3.save(c3_path_webp, 'WEBP', quality=95)
    
    print(f"Done: {key} (Card 1: 1000x560, Cards 2 & 3: 800x360)")

print("All 27 cards successfully created!")
