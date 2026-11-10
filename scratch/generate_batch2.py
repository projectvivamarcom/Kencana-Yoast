from PIL import Image
import numpy as np

def generate_product_cards(name, src_path, c1_crop, c2_crop, c3_crop, c1_scale_w, c2_scale_h_or_w, c3_scale_h_or_w):
    im = Image.open(src_path)
    c1_full = im.crop((0, 0, 1042, 809))
    c2_full = im.crop((1088, 0, 1088 + 832, 390))
    c3_full = im.crop((1088, 419, 1088 + 832, 419 + 390))
    
    # 1. Card 1: 1000x560
    r1 = c1_full.crop(c1_crop)
    canvas1 = Image.new('RGB', (1000, 560), (255, 255, 255))
    scale1 = c1_scale_w / r1.width
    w1 = int(c1_scale_w)
    h1 = int(r1.height * scale1)
    if h1 > 480:
        h1 = 480
        w1 = int(r1.width * (480 / r1.height))
    r1_res = r1.resize((w1, h1), Image.Resampling.LANCZOS)
    canvas1.paste(r1_res, ((1000 - w1) // 2, (560 - h1) // 2), r1_res if r1_res.mode == 'RGBA' else None)
    out1 = f'frontend/website/public/assets/roofing-walling/atap/{name}-showcase-card1.webp'
    canvas1.save(out1, quality=95)
    
    # 2. Card 2: 800x360
    r2 = c2_full.crop(c2_crop)
    canvas2 = Image.new('RGB', (800, 360), (255, 255, 255))
    if 'h' in c2_scale_h_or_w:
        target_h = c2_scale_h_or_w['h']
        scale2 = target_h / r2.height
        h2 = int(target_h)
        w2 = int(r2.width * scale2)
        if w2 > 740:
            w2 = 740
            h2 = int(r2.height * (740 / r2.width))
    else:
        target_w = c2_scale_h_or_w['w']
        scale2 = target_w / r2.width
        w2 = int(target_w)
        h2 = int(r2.height * scale2)
        if h2 > 320:
            h2 = 320
            w2 = int(r2.width * (320 / r2.height))
    r2_res = r2.resize((w2, h2), Image.Resampling.LANCZOS)
    canvas2.paste(r2_res, ((800 - w2) // 2, (360 - h2) // 2), r2_res if r2_res.mode == 'RGBA' else None)
    out2 = f'frontend/website/public/assets/roofing-walling/atap/{name}-showcase-card2.webp'
    canvas2.save(out2, quality=95)

    # 3. Card 3: 800x360
    r3 = c3_full.crop(c3_crop)
    canvas3 = Image.new('RGB', (800, 360), (255, 255, 255))
    if 'h' in c3_scale_h_or_w:
        target_h = c3_scale_h_or_w['h']
        scale3 = target_h / r3.height
        h3 = int(target_h)
        w3 = int(r3.width * scale3)
        if w3 > 740:
            w3 = 740
            h3 = int(r3.height * (740 / r3.width))
    else:
        target_w = c3_scale_h_or_w['w']
        scale3 = target_w / r3.width
        w3 = int(target_w)
        h3 = int(r3.height * scale3)
        if h3 > 320:
            h3 = 320
            w3 = int(r3.width * (320 / r3.height))
    r3_res = r3.resize((w3, h3), Image.Resampling.LANCZOS)
    canvas3.paste(r3_res, ((800 - w3) // 2, (360 - h3) // 2), r3_res if r3_res.mode == 'RGBA' else None)
    out3 = f'frontend/website/public/assets/roofing-walling/atap/{name}-showcase-card3.webp'
    canvas3.save(out3, quality=95)

    print(f'Done {name}: card1={w1}x{h1}, card2={w2}x{h2}, card3={w3}x{h3}')

# --- ECOTRIM ---
# C1: render is X=49..986, Y=342..462 (Tampungan area atap lebih luas)
# C2: render is X=0..500, Y=79..389 (Sambungan rapat antibocor)
# C3: render is X=0..550, Y=0..322 (Daya alir optimal)
generate_product_cards(
    'ecotrim',
    'frontend/website/public/assets/img/detil-produk-ecotrim.webp',
    c1_crop=(45, 340, 990, 470),
    c2_crop=(0, 160, 480, 389),
    c3_crop=(0, 0, 480, 320),
    c1_scale_w=920,
    c2_scale_h_or_w={'h': 270},
    c3_scale_h_or_w={'h': 280}
)

# --- ECONINE ---
# C1: render is X=61..987, Y=229..459 (Tampungan area atap efisien)
# C2: render is X=0..500, Y=140..293 (Sambungan rapat antibocor)
# C3: render is X=0..550, Y=0..344 (Daya alir optimal)
generate_product_cards(
    'econine',
    'frontend/website/public/assets/img/detil-produk-econine.webp',
    c1_crop=(55, 225, 990, 465),
    c2_crop=(0, 135, 480, 295),
    c3_crop=(0, 0, 480, 340),
    c1_scale_w=920,
    c2_scale_h_or_w={'h': 260},
    c3_scale_h_or_w={'h': 280}
)

# --- KR-9 ---
# C1: render is X=107..951, Y=256..543 (Tampungan area atap rapat)
# C2: render is X=0..500, Y=122..311 (Sambungan rapat antibocor)
# C3: render is X=250..800, Y=44..291 (Daya alir optimal)
generate_product_cards(
    'kr9',
    'frontend/website/public/assets/img/detil-produk-kr9.webp',
    c1_crop=(100, 250, 955, 545),
    c2_crop=(0, 120, 480, 315),
    c3_crop=(250, 40, 800, 300),
    c1_scale_w=900,
    c2_scale_h_or_w={'h': 270},
    c3_scale_h_or_w={'w': 720}
)

# --- KR-12 ---
# C1: render is X=80..977, Y=187..519 (Tampungan area atap lebih luas)
# C2: render is X=0..500, Y=121..310 (Sambungan rapat antibocor)
# C3: render is X=0..550, Y=0..313 (Daya alir optimal)
generate_product_cards(
    'kr12',
    'frontend/website/public/assets/img/detil-produk-kr12.webp',
    c1_crop=(75, 185, 980, 520),
    c2_crop=(0, 120, 480, 315),
    c3_crop=(0, 0, 480, 315),
    c1_scale_w=900,
    c2_scale_h_or_w={'h': 270},
    c3_scale_h_or_w={'h': 280}
)

# --- UPVC ---
# C1: Menggunakan Unplasticized mudah didaur ulang (X=315..533, Y=619..656) -> render is Y=200..550
# C2: Ruangan lebih sejuk (X_rel=515, Y=172..209) -> render is X=0..480, Y=100..320
# C3: Perlindungan Sinar UV (X_rel=558, Y=244..282) -> render is X=0..480, Y=0..320
generate_product_cards(
    'upvc',
    'frontend/website/public/assets/img/detil-produk-upvc.webp',
    c1_crop=(100, 200, 950, 550),
    c2_crop=(0, 100, 480, 320),
    c3_crop=(0, 0, 480, 320),
    c1_scale_w=900,
    c2_scale_h_or_w={'h': 270},
    c3_scale_h_or_w={'h': 280}
)

# --- ECOLIP ---
# C1: Tampungan area atap efisien (X=0..1041, Y=171..511)
# C2: Sambungan rapat antibocor (X=105..680, Y=54..344)
# C3: Pengikat kuat dan ketahanan tinggi (X=44..780, Y=113..184)
generate_product_cards(
    'ecoclip',
    'frontend/website/public/assets/roofing-walling/atap/detil-produk-ecoclip.webp',
    c1_crop=(50, 170, 990, 515),
    c2_crop=(100, 50, 680, 345),
    c3_crop=(40, 110, 780, 190),
    c1_scale_w=920,
    c2_scale_h_or_w={'h': 280},
    c3_scale_h_or_w={'w': 720}
)
