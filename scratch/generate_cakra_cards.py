import os
from PIL import Image, ImageDraw
import numpy as np

out_dir = 'frontend/website/public/assets/roofing-walling/genteng'

# 1. GENTENG CAKRA (from detil-produk-genteng-cakra.webp)
im_cakra = Image.open('frontend/website/public/assets/img/detil-produk-genteng-cakra.webp')
c1_raw = im_cakra.crop((0, 0, 1042, 819))
c2_raw = im_cakra.crop((1088, 0, 1088 + 832, 395))
c3_raw = im_cakra.crop((1088, 420, 1088 + 832, 420 + 395))

# C1 Cakra: Render is X=111..957, Y=215..543 (846 x 328)
# Text is at Y=610 (Profil gelombang ekstra kuat)
r1_cakra = c1_raw.crop((105, 210, 960, 550))
canvas1_cakra = Image.new('RGB', (1000, 560), (255, 255, 255))
scale = 920 / r1_cakra.width
w = 920
h = int(r1_cakra.height * scale)
r1_res = r1_cakra.resize((w, h), Image.Resampling.LANCZOS)
canvas1_cakra.paste(r1_res, ((1000 - w) // 2, (560 - h) // 2), r1_res if r1_res.mode == 'RGBA' else None)
canvas1_cakra.save(f'{out_dir}/genteng-cakra-showcase-card1.webp', quality=95)

# C2 Cakra: Render is at Y=200..280, X=66..755 (690 x 80)
# Text was at X=204..616, Y=80..160
r2_cakra = c2_raw.crop((60, 195, 760, 285))
canvas2_cakra = Image.new('RGB', (800, 360), (255, 255, 255))
scale = 740 / r2_cakra.width
w = 740
h = int(r2_cakra.height * scale)
r2_res = r2_cakra.resize((w, h), Image.Resampling.LANCZOS)
canvas2_cakra.paste(r2_res, ((800 - w) // 2, (360 - h) // 2), r2_res if r2_res.mode == 'RGBA' else None)
canvas2_cakra.save(f'{out_dir}/genteng-cakra-showcase-card2.webp', quality=95)

# C3 Cakra: Render is at Y=40..370, X=230..831
# Text was at X=70..300, Y=200..280 (Daya alir optimal)
# Clean text area:
c3_clean = c3_raw.copy()
draw = ImageDraw.Draw(c3_clean)
draw.rectangle([0, 190, 310, 300], fill=(255, 255, 255))
r3_cakra = c3_clean.crop((230, 40, 830, 370))
canvas3_cakra = Image.new('RGB', (800, 360), (255, 255, 255))
scale = 300 / r3_cakra.height
h = 300
w = int(r3_cakra.width * scale)
if w > 740:
    w = 740
    h = int(r3_cakra.height * (740 / r3_cakra.width))
r3_res = r3_cakra.resize((w, h), Image.Resampling.LANCZOS)
canvas3_cakra.paste(r3_res, ((800 - w) // 2, (360 - h) // 2), r3_res if r3_res.mode == 'RGBA' else None)
canvas3_cakra.save(f'{out_dir}/genteng-cakra-showcase-card3.webp', quality=95)

print('Generated Cakra showcase cards')
