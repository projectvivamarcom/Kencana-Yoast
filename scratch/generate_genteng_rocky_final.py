import os
from PIL import Image
import numpy as np

# Directories
target_dirs = [
    'frontend/website/public/assets/roofing-walling/genteng',
    'frontend/website/.output/public/assets/roofing-walling/genteng',
    'frontend/admin/public/assets/roofing-walling/genteng',
    'frontend/admin/dist/assets/roofing-walling/genteng'
]

# Ensure dirs exist if parent exists
valid_dirs = []
for d in target_dirs:
    if os.path.exists(os.path.dirname(d)):
        os.makedirs(d, exist_ok=True)
        valid_dirs.append(d)

print('Target dirs:', valid_dirs)

# ----------------------------------------------------
# 1. CARD 1: Full Sheet Genteng Rocky Batu Alam (1000 x 560)
# ----------------------------------------------------
rocky_raw = Image.open('frontend/website/public/assets/roofing-walling/genteng/genteng-rocky.png')
# genteng-rocky.png is (704, 315) RGBA
# Scale to width 915, height 410 (clean Lanczos)
tw1 = 915
th1 = int(rocky_raw.height * (tw1 / rocky_raw.width))
rocky_scaled = rocky_raw.resize((tw1, th1), Image.Resampling.LANCZOS)

card1 = Image.new('RGB', (1000, 560), (255, 255, 255))
x1 = (1000 - tw1) // 2
y1 = (560 - th1) // 2
card1.paste(rocky_scaled, (x1, y1), rocky_scaled)

# ----------------------------------------------------
# 2. CARD 2: Sambungan Rapat Interlock Batu Alam (800 x 360)
# ----------------------------------------------------
im_k2 = Image.open('frontend/website/public/assets/roofing-walling/genteng/genteng-klasik-card-sambungan-clean.png')
w2, h2 = im_k2.size
arr_k2 = np.array(im_k2).astype(float)
alpha2 = arr_k2[:, :, 3]

# Tile rocky diffuse texture
tex = Image.open('frontend/website/scratch/rocky_diffuse_dense.jpg')
tex_tiled2 = Image.new('RGB', (w2, h2))
for tx in range(0, w2, tex.width):
    for ty in range(0, h2, tex.height):
        tex_tiled2.paste(tex, (tx, ty))

arr_tex2 = np.array(tex_tiled2).astype(float)[:, :, 0]
granule2 = (arr_tex2 - 175.0) / 175.0 * 0.35
shading2 = arr_k2[:, :, 0] / 140.0

target_r2 = 223.5 * (shading2 ** 0.65) * (1.0 + granule2)
target_g2 = 57.7 * (shading2 ** 0.65) * (1.0 + granule2 * 1.05)
target_b2 = 40.7 * (shading2 ** 0.65) * (1.0 + granule2 * 1.1)

out2 = np.zeros((h2, w2, 4), dtype=np.uint8)
out2[:, :, 0] = np.clip(target_r2, 0, 255).astype(np.uint8)
out2[:, :, 1] = np.clip(target_g2, 0, 255).astype(np.uint8)
out2[:, :, 2] = np.clip(target_b2, 0, 255).astype(np.uint8)
out2[:, :, 3] = alpha2.astype(np.uint8)

res2 = Image.fromarray(out2)
tw2 = 736
th2 = int(res2.height * (tw2 / res2.width))
res2_scaled = res2.resize((tw2, th2), Image.Resampling.LANCZOS)

card2 = Image.new('RGB', (800, 360), (255, 255, 255))
x2 = (800 - tw2) // 2
y2 = (360 - th2) // 2
card2.paste(res2_scaled, (x2, y2), res2_scaled)

# ----------------------------------------------------
# 3. CARD 3: Profil Gelombang Kokoh Batu Alam (800 x 360)
# ----------------------------------------------------
im_k3 = Image.open('frontend/website/public/assets/roofing-walling/genteng/genteng-klasik-card-dayaalir-clean.png')
w3, h3 = im_k3.size
arr_k3 = np.array(im_k3).astype(float)
alpha3 = arr_k3[:, :, 3]

tex_tiled3 = Image.new('RGB', (w3, h3))
for tx in range(0, w3, tex.width):
    for ty in range(0, h3, tex.height):
        tex_tiled3.paste(tex, (tx, ty))

arr_tex3 = np.array(tex_tiled3).astype(float)[:, :, 0]
granule3 = (arr_tex3 - 175.0) / 175.0 * 0.35
shading3 = arr_k3[:, :, 0] / 155.0

target_r3 = 223.5 * (shading3 ** 0.65) * (1.0 + granule3)
target_g3 = 57.7 * (shading3 ** 0.65) * (1.0 + granule3 * 1.05)
target_b3 = 40.7 * (shading3 ** 0.65) * (1.0 + granule3 * 1.1)

out3 = np.zeros((h3, w3, 4), dtype=np.uint8)
out3[:, :, 0] = np.clip(target_r3, 0, 255).astype(np.uint8)
out3[:, :, 1] = np.clip(target_g3, 0, 255).astype(np.uint8)
out3[:, :, 2] = np.clip(target_b3, 0, 255).astype(np.uint8)
out3[:, :, 3] = alpha3.astype(np.uint8)

res3 = Image.fromarray(out3)
th3 = 300
tw3 = int(res3.width * (th3 / res3.height))
res3_scaled = res3.resize((tw3, th3), Image.Resampling.LANCZOS)

card3 = Image.new('RGB', (800, 360), (255, 255, 255))
x3 = (800 - tw3) // 2
y3 = (360 - th3) // 2
card3.paste(res3_scaled, (x3, y3), res3_scaled)

# ----------------------------------------------------
# Save to all target dirs in WebP (q=95) and PNG
# ----------------------------------------------------
cards = [
    ('genteng-rocky-showcase-card1', card1),
    ('genteng-rocky-showcase-card2', card2),
    ('genteng-rocky-showcase-card3', card3)
]

for base_name, img in cards:
    for d in valid_dirs:
        webp_path = os.path.join(d, f'{base_name}.webp')
        png_path = os.path.join(d, f'{base_name}.png')
        img.save(webp_path, 'WEBP', quality=95)
        img.save(png_path, 'PNG')
        print(f'Saved {webp_path} and {png_path}')

print('\nAll 3 Genteng Rocky showcase cards generated successfully with Batu Alam finish!')
