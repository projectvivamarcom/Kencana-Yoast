from PIL import Image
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

# LENGKUNG FLORA Card 2: flush-right (since right edge is cut off), crop 26px feather on right
c2_lf = Image.open(os.path.join(OUT_DIR, 'lengkung-flora-card-sambungan-clean.png')).convert('RGBA')
c2_lf_crop = c2_lf.crop((0, 0, c2_lf.width - 26, c2_lf.height))
h2 = 250
w2 = round(c2_lf_crop.width * (h2 / c2_lf_crop.height))
r2 = c2_lf_crop.resize((w2, h2), Image.Resampling.LANCZOS)
can2 = make_canvas(800, 360)
paste_rgba_on_white(can2, r2, 800 - w2, (360 - h2) // 2)
save_webp(can2, 'lengkung-flora-showcase-card2.webp')

# LENGKUNG FLORA Card 3: flush-left (since left edge is cut off)
c3_lf = Image.open(os.path.join(OUT_DIR, 'lengkung-flora-card-dayaalir-clean.png')).convert('RGBA')
h3 = 250
w3 = round(c3_lf.width * (h3 / c3_lf.height))
r3 = c3_lf.resize((w3, h3), Image.Resampling.LANCZOS)
can3 = make_canvas(800, 360)
paste_rgba_on_white(can3, r3, 0, (360 - h3) // 2)
save_webp(can3, 'lengkung-flora-showcase-card3.webp')

# ATAP LENGKUNG Card 2: crop (18, 12, width-18, height) to eliminate rounded corner notches
c2_al = Image.open(os.path.join(OUT_DIR, 'atap-lengkung-showcase-card2.png')).convert('RGBA')
c2_al_crop = c2_al.crop((18, 12, c2_al.width - 18, c2_al.height))
w2 = 1000
h2 = round(c2_al_crop.height * (w2 / c2_al_crop.width))
r2 = c2_al_crop.resize((w2, h2), Image.Resampling.LANCZOS)
can2 = make_canvas(1000, 500)
paste_rgba_on_white(can2, r2, 0, (500 - h2) // 2)
save_webp(can2, 'atap-lengkung-showcase-card2.webp')
