import os
from PIL import Image

files_to_check = [
    'showcase-kanalum-kokoh.png',
    'showcase-kanalum-az100.png',
    'showcase-kanalum-tahan-karat.png',
    'part-kanalum-kokoh.png',
    'part-kanalum-bahan.png',
    'part-kanalum-lubang.png',
    'showcase-cnp-baja-lubang-trekstang.png',
    'showcase-cnp-baja-beban-berat.png',
    'showcase-cnp-baja-profil-c.png',
    'part-metal-stud-tahanapi.png',
    'part-metal-stud-ringan.png',
    'part-metal-stud-jalurkabel.png',
    'part-u-runner-tahanapi.png',
    'part-u-runner-ringan.png',
    'part-u-runner-dudukan.png',
]

base_dir = 'frontend/website/public/assets/struktural'

for fname in files_to_check:
    path = os.path.join(base_dir, fname)
    if not os.path.exists(path):
        print(f"NOT FOUND: {fname}")
        continue
    img = Image.open(path)
    # Check corner pixels
    corners = []
    w, h = img.size
    if img.mode == 'RGBA':
        c_tl = img.getpixel((0, 0))
        c_tr = img.getpixel((w - 1, 0))
        c_bl = img.getpixel((0, h - 1))
        c_br = img.getpixel((w - 1, h - 1))
        corners = [c_tl, c_tr, c_bl, c_br]
    elif img.mode == 'RGB':
        c_tl = img.getpixel((0, 0))
        c_tr = img.getpixel((w - 1, 0))
        c_bl = img.getpixel((0, h - 1))
        c_br = img.getpixel((w - 1, h - 1))
        corners = [c_tl, c_tr, c_bl, c_br]
    print(f"{fname:38} | size: {str(img.size):12} | mode: {img.mode:4} | corners: {corners}")
