import os
from PIL import Image

out_dir = 'frontend/website/public/assets/roofing-walling/genteng'
os.makedirs(out_dir, exist_ok=True)

def generate_genteng_showcase(name):
    # 1. Card 1: 1000 x 560
    c1_path = f'{out_dir}/genteng-{name}-card-tampungan-clean.png'
    r1 = Image.open(c1_path).convert('RGBA')
    canvas1 = Image.new('RGB', (1000, 560), (255, 255, 255))
    scale1 = 920 / r1.width
    w1 = 920
    h1 = int(r1.height * scale1)
    if h1 > 480:
        h1 = 480
        w1 = int(r1.width * (480 / r1.height))
    r1_res = r1.resize((w1, h1), Image.Resampling.LANCZOS)
    canvas1.paste(r1_res, ((1000 - w1) // 2, (560 - h1) // 2), r1_res)
    canvas1.save(f'{out_dir}/genteng-{name}-showcase-card1.webp', quality=95)

    # 2. Card 2: 800 x 360
    c2_path = f'{out_dir}/genteng-{name}-card-sambungan-clean.png'
    r2 = Image.open(c2_path).convert('RGBA')
    canvas2 = Image.new('RGB', (800, 360), (255, 255, 255))
    # Sambungan is a horizontal strip (690x62..84).
    # We want it scaled nicely to width ~740 (or height ~160-200 if taller)
    scale2 = 740 / r2.width
    w2 = 740
    h2 = int(r2.height * scale2)
    if h2 > 280:
        h2 = 280
        w2 = int(r2.width * (280 / r2.height))
    r2_res = r2.resize((w2, h2), Image.Resampling.LANCZOS)
    canvas2.paste(r2_res, ((800 - w2) // 2, (360 - h2) // 2), r2_res)
    canvas2.save(f'{out_dir}/genteng-{name}-showcase-card2.webp', quality=95)

    # 3. Card 3: 800 x 360
    c3_path = f'{out_dir}/genteng-{name}-card-dayaalir-clean.png'
    r3 = Image.open(c3_path).convert('RGBA')
    canvas3 = Image.new('RGB', (800, 360), (255, 255, 255))
    scale3 = 300 / r3.height
    h3 = 300
    w3 = int(r3.width * scale3)
    if w3 > 740:
        w3 = 740
        h3 = int(r3.height * (740 / r3.width))
    r3_res = r3.resize((w3, h3), Image.Resampling.LANCZOS)
    canvas3.paste(r3_res, ((800 - w3) // 2, (360 - h3) // 2), r3_res)
    canvas3.save(f'{out_dir}/genteng-{name}-showcase-card3.webp', quality=95)

    print(f'Generated {name}: c1={w1}x{h1}, c2={w2}x{h2}, c3={w3}x{h3}')

for n in ['cakra', 'klasik', 'rocky', 'toratora']:
    generate_genteng_showcase(n)
