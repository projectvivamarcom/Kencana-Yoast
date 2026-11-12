from PIL import Image
import numpy as np
import os

OUT_DIR = 'frontend/website/public/assets/roofing-walling/atap'

def paste_rgba_on_white(canvas, rgba_img, x, y):
    if rgba_img.mode != 'RGBA':
        rgba_img = rgba_img.convert('RGBA')
    canvas.paste(rgba_img, (x, y), rgba_img)

def make_canvas(w, h):
    return Image.new('RGB', (w, h), (255, 255, 255))

def save_webp(im, filename):
    path = os.path.join(OUT_DIR, filename)
    im.save(path, quality=95)
    print(f'Saved {filename}: {im.size}')

# ============================================================
# 1. KR-10 760
# ============================================================
# Card 1: 1000x560
c1_kr10 = Image.open(os.path.join(OUT_DIR, 'kr10-card-tampungan-clean.png')).convert('RGBA')
# Full width = 1000
w1 = 1000
h1 = round(c1_kr10.height * (w1 / c1_kr10.width))
r1 = c1_kr10.resize((w1, h1), Image.Resampling.LANCZOS)
can1 = make_canvas(1000, 560)
paste_rgba_on_white(can1, r1, 0, (560 - h1) // 2)
save_webp(can1, 'kr10-showcase-card1.webp')

# Card 2: 800x360
# Crop 26px feather from left/right -> width 422, height 190
c2_kr10 = Image.open(os.path.join(OUT_DIR, 'kr10-card-sambungan-clean.png')).convert('RGBA')
c2_kr10_crop = c2_kr10.crop((26, 0, c2_kr10.width - 26, c2_kr10.height))
# Scale to width=800
w2 = 800
h2 = round(c2_kr10_crop.height * (w2 / c2_kr10_crop.width)) # ~360
# If h2 is 360, wait: on desktop Card 2 container (~440x140 = 3.14 ratio),
# object-cover crops top/bottom by ~53px out of 360.
# Let's check if scaling to 800x360 (h2=360) cuts too much or if fitting inside 800x360 cleanly works.
# Wait: 422x190 scaled to width=800 is 800x360 exactly, with 0 distortion.
r2 = c2_kr10_crop.resize((w2, h2), Image.Resampling.LANCZOS)
can2 = make_canvas(800, 360)
paste_rgba_on_white(can2, r2, 0, (360 - h2) // 2)
save_webp(can2, 'kr10-showcase-card2.webp')

# Card 3: 800x360
c3_kr10 = Image.open(os.path.join(OUT_DIR, 'kr10-card-dayaalir-clean.png')).convert('RGBA')
# Scale proportionally to height=280 (fits well within 360 and Desktop ~440x140 object-cover crop if width <= 720? Wait!)
# Let's check: on desktop Card 3, container is ALSO ~440x140 (ratio 3.14)!
# If Card 3 image is 800x360 (ratio 2.22), desktop object-cover scales 800->440 (height 198 -> clips 29px top & bottom -> 53px out of 360).
# So content in Card 3 MUST stay within Y=[55..305] (height <= 250) so NOTHING is clipped on desktop object-cover!
h3 = 240
w3 = round(c3_kr10.width * (h3 / c3_kr10.height)) # 580 * 240 / 240 = 580
if w3 > 740:
    w3 = 740
    h3 = round(c3_kr10.height * (w3 / c3_kr10.width))
r3 = c3_kr10.resize((w3, h3), Image.Resampling.LANCZOS)
can3 = make_canvas(800, 360)
paste_rgba_on_white(can3, r3, (800 - w3) // 2, (360 - h3) // 2)
save_webp(can3, 'kr10-showcase-card3.webp')


# ============================================================
# 2. GELOMBANG BULAT
# ============================================================
c1_gb = Image.open(os.path.join(OUT_DIR, 'gelombang-bulat-card-tampungan-clean.png')).convert('RGBA')
w1 = 1000
h1 = round(c1_gb.height * (w1 / c1_gb.width)) # ~533
if h1 > 530:
    # Keep tiny breathing room vertically so tips don't touch top/bottom bar in 1.88:1 container
    h1 = 520
    w1 = round(c1_gb.width * (h1 / c1_gb.height)) # 975 -> wait, we want edge to edge at bottom!
# Wait: 675x360 -> 1000x533. On desktop Card 1 (~638x340 = 1.876:1),
# 1000x560 (1.786:1) fits width=638, height=357, cropping only 8.5px top & 8.5px bottom (which corresponds to 15px top/bottom of 560).
# Since (560 - 533)/2 = 13.5px, 13.5px < 15px means only 1.5px of tip touches edge, completely safe and 100% edge to edge horizontally!
w1 = 1000
h1 = round(c1_gb.height * (w1 / c1_gb.width)) # 533
r1 = c1_gb.resize((w1, h1), Image.Resampling.LANCZOS)
can1 = make_canvas(1000, 560)
paste_rgba_on_white(can1, r1, 0, (560 - h1) // 2)
save_webp(can1, 'gelombang-bulat-showcase-card1.webp')

# Card 2: crop 26px feather left and right -> 509x177
c2_gb = Image.open(os.path.join(OUT_DIR, 'gelombang-bulat-card-sambungan-clean.png')).convert('RGBA')
c2_gb_crop = c2_gb.crop((26, 0, c2_gb.width - 26, c2_gb.height))
w2 = 800
h2 = round(c2_gb_crop.height * (w2 / c2_gb_crop.width)) # 177 * 800 / 509 = 278
r2 = c2_gb_crop.resize((w2, h2), Image.Resampling.LANCZOS)
can2 = make_canvas(800, 360)
paste_rgba_on_white(can2, r2, 0, (360 - h2) // 2)
save_webp(can2, 'gelombang-bulat-showcase-card2.webp')

# Card 3: 600x63 -> scale width=740, height=78 centered on 800x360
c3_gb = Image.open(os.path.join(OUT_DIR, 'gelombang-bulat-card-dayaalir-clean.png')).convert('RGBA')
w3 = 740
h3 = round(c3_gb.height * (w3 / c3_gb.width))
r3 = c3_gb.resize((w3, h3), Image.Resampling.LANCZOS)
can3 = make_canvas(800, 360)
paste_rgba_on_white(can3, r3, (800 - w3) // 2, (360 - h3) // 2)
save_webp(can3, 'gelombang-bulat-showcase-card3.webp')


# ============================================================
# 3. LENGKUNG FLORA
# ============================================================
c1_lf = Image.open(os.path.join(OUT_DIR, 'lengkung-flora-card-tampungan-clean.png')).convert('RGBA')
# Wait: 682x459 (ratio 1.486). If scaled to h=500 -> w=743.
# On 1000x560, it's centered architectural canopy with floral cutout tips intact!
h1 = 500
w1 = round(c1_lf.width * (h1 / c1_lf.height))
r1 = c1_lf.resize((w1, h1), Image.Resampling.LANCZOS)
can1 = make_canvas(1000, 560)
paste_rgba_on_white(can1, r1, (1000 - w1) // 2, (560 - h1) // 2)
save_webp(can1, 'lengkung-flora-showcase-card1.webp')

# Card 2: 501x339 -> crop 26px right feather (left has curved top edge so crop only x=0..475? Wait let's check!)
c2_lf = Image.open(os.path.join(OUT_DIR, 'lengkung-flora-card-sambungan-clean.png')).convert('RGBA')
c2_lf_crop = c2_lf.crop((0, 0, c2_lf.width - 26, c2_lf.height))
# Keep inside Y=[55..305] so desktop object-cover doesn't clip bottom points? Or center cleanly at h=260
h2 = 250
w2 = round(c2_lf_crop.width * (h2 / c2_lf_crop.height))
r2 = c2_lf_crop.resize((w2, h2), Image.Resampling.LANCZOS)
can2 = make_canvas(800, 360)
paste_rgba_on_white(can2, r2, (800 - w2) // 2, (360 - h2) // 2)
save_webp(can2, 'lengkung-flora-showcase-card2.webp')

# Card 3: 567x350
c3_lf = Image.open(os.path.join(OUT_DIR, 'lengkung-flora-card-dayaalir-clean.png')).convert('RGBA')
h3 = 250
w3 = round(c3_lf.width * (h3 / c3_lf.height))
r3 = c3_lf.resize((w3, h3), Image.Resampling.LANCZOS)
can3 = make_canvas(800, 360)
paste_rgba_on_white(can3, r3, (800 - w3) // 2, (360 - h3) // 2)
save_webp(can3, 'lengkung-flora-showcase-card3.webp')


# ============================================================
# 4. ATAP LENGKUNG (2-Card Equal Grid, ~526x260 = 2.02:1)
# ============================================================
c1_al = Image.open(os.path.join(OUT_DIR, 'atap-lengkung-showcase-card1.png')).convert('RGBA')
# 972x263 -> scale to width=1000 -> height=271
w1 = 1000
h1 = round(c1_al.height * (w1 / c1_al.width))
r1 = c1_al.resize((w1, h1), Image.Resampling.LANCZOS)
can1 = make_canvas(1000, 500)
paste_rgba_on_white(can1, r1, 0, (500 - h1) // 2)
save_webp(can1, 'atap-lengkung-showcase-card1.webp')

c2_al = Image.open(os.path.join(OUT_DIR, 'atap-lengkung-showcase-card2.png')).convert('RGBA')
# Crop 16px from left and right to remove the rounded top-corner curve artifact
c2_al_crop = c2_al.crop((16, 0, c2_al.width - 16, c2_al.height))
w2 = 1000
h2 = round(c2_al_crop.height * (w2 / c2_al_crop.width)) # ~291
r2 = c2_al_crop.resize((w2, h2), Image.Resampling.LANCZOS)
can2 = make_canvas(1000, 500)
paste_rgba_on_white(can2, r2, 0, (500 - h2) // 2)
save_webp(can2, 'atap-lengkung-showcase-card2.webp')


# ============================================================
# 5. AIRCLAD
# ============================================================
c1_ac = Image.open(os.path.join(OUT_DIR, 'airclad.png')).convert('RGBA')
# Crop content X=277..1122, Y=34..464 -> 846x431
c1_ac_crop = c1_ac.crop((277, 34, 1123, 465))
w1 = 940
h1 = round(c1_ac_crop.height * (w1 / c1_ac_crop.width)) # 479
r1 = c1_ac_crop.resize((w1, h1), Image.Resampling.LANCZOS)
can1 = make_canvas(1000, 560)
paste_rgba_on_white(can1, r1, (1000 - w1) // 2, (560 - h1) // 2)
save_webp(can1, 'airclad-showcase-card1.webp')

# Card 2: airclad-card-ventilasi-clean.png (600x260, content X=117..579)
# Notice the panel has a clean left end, and right side is cut cleanly against frame edge.
# If we crop X=170..570 (pure ventilated horizontal louvers edge to edge, width=400, height=260),
# wait: 400x260 -> wait, if we crop X=117..575 it keeps the left edge, OR if we scale full panel edge-to-edge?
# Let's check: X=190..575 (width=385, height=260) scaled to width=800 -> height=540 (too tall for 360!).
# Instead let's crop Y=30..230, X=195..575? No, cropping too much hides the panel identity.
# Wait: what if we keep X=117..579 (462x260), scale to height=250 -> width=444, centered on 800x360?
# Or flush right on 800x360 (since right edge is cut off, attaching cut edge to right card border looks natural!).
c2_ac = Image.open(os.path.join(OUT_DIR, 'airclad-card-ventilasi-clean.png')).convert('RGBA')
c2_ac_crop = c2_ac.crop((117, 0, 579, 260))
h2 = 250
w2 = round(c2_ac_crop.width * (h2 / c2_ac_crop.height)) # 444
r2 = c2_ac_crop.resize((w2, h2), Image.Resampling.LANCZOS)
can2 = make_canvas(800, 360)
paste_rgba_on_white(can2, r2, 800 - w2, (360 - h2) // 2) # flush right!
save_webp(can2, 'airclad-showcase-card2.webp')

c3_ac = Image.open(os.path.join(OUT_DIR, 'airclad-card-cladding-clean.png')).convert('RGBA')
c3_ac_crop = c3_ac.crop((146, 0, 600, 260))
h3 = 250
w3 = round(c3_ac_crop.width * (h3 / c3_ac_crop.height)) # 437
r3 = c3_ac_crop.resize((w3, h3), Image.Resampling.LANCZOS)
can3 = make_canvas(800, 360)
paste_rgba_on_white(can3, r3, 800 - w3, (360 - h3) // 2) # flush right!
save_webp(can3, 'airclad-showcase-card3.webp')

print("All remaining roofing cards generated successfully!")
