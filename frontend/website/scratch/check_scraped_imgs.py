import glob
import re
import os

files = glob.glob('frontend/website/scratch/roofing_atap/*.html')
for f in sorted(files):
    name = os.path.basename(f)
    with open(f, 'r', encoding='utf-8', errors='ignore') as fp:
        html = fp.read()
    print(f"=== {name} ===")
    # Find popup / modal / lightbox images or images mentioning teknis / spek / drawing
    imgs = set(re.findall(r'https?://[^\s"\'<>]+\.(?:png|jpg|jpeg|webp)', html, re.I))
    for img in sorted(imgs):
        if any(k in img.lower() for k in ['spek', 'spesifikasi', 'detail', 'popup', 'pop-up', 'teknis', 'modal', 'dimensi']):
            print("  ", img)
