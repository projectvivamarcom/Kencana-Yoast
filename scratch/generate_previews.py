import os
from PIL import Image

files = [
    'showcase-kanalum-kokoh.png',
    'showcase-kanalum-az100.png',
    'showcase-kanalum-tahan-karat.png',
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
out_dir = 'scratch/inspect_previews'
os.makedirs(out_dir, exist_ok=True)

for fname in files:
    path = os.path.join(base_dir, fname)
    img = Image.open(path)
    # Composite over white background to see clearly
    comp = Image.new('RGB', img.size, (255, 255, 255))
    if img.mode == 'RGBA':
        comp.paste(img, (0, 0), img)
    else:
        comp.paste(img, (0, 0))
    # resize thumbnail
    comp.thumbnail((400, 300), Image.Resampling.LANCZOS)
    out_path = os.path.join(out_dir, f'thumb_{fname}')
    comp.save(out_path)
    print(f"Saved preview: {out_path} (orig size: {img.size})")
