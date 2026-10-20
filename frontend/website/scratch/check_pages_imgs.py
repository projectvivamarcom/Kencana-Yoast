import glob
import re

files = [
    'frontend/website/scratch/page_atap-lengkung.html',
    'frontend/website/scratch/page_nok-atap-standart.html',
    'frontend/website/scratch/page_nok-genteng.html',
    'frontend/website/scratch/page_nok-spc.html',
    'frontend/website/scratch/page_nokbulat.html',
    'frontend/website/scratch/page_nokcropping.html',
]
for f in files:
    with open(f, 'r', encoding='utf-8', errors='ignore') as fp:
        html = fp.read()
    imgs = set(re.findall(r'https?://[^\s"\'<>]+\.(?:png|jpg|jpeg|webp)', html, re.I))
    print(f"=== {f} ===")
    for img in sorted(imgs):
        if any(k in img.lower() for k in ['spek', 'spesifikasi', 'detail', 'popup', 'pop-up', 'teknis', 'modal', 'dimensi']):
            print("  ", img)
