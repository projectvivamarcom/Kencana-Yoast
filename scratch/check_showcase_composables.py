import os
import re

composables_dir = 'frontend/website/composables'
for fname in sorted(os.listdir(composables_dir)):
    if not fname.endswith('.ts'):
        continue
    fpath = os.path.join(composables_dir, fname)
    with open(fpath, 'r', encoding='utf-8') as f:
        content = f.read()
    if 'showcaseItems' in content:
        # Find all objects inside showcaseItems
        print(f"\n=== {fname} ===")
        # search for items with image
        blocks = re.findall(r'\{[^{}]*image:[^{}]*\}', content, re.DOTALL)
        for b in blocks:
            img = re.search(r"image:\s*'([^']+)'", b)
            fit = re.search(r"fit:\s*'([^']+)'", b)
            title = re.search(r"title:\s*(?:isEn\.value\s*\?\s*'[^']+'\s*:\s*)?'([^']+)'", b)
            img_val = img.group(1) if img else "no-image"
            fit_val = fit.group(1) if fit else "MISSING"
            title_val = title.group(1) if title else "no-title"
            print(f"  {title_val} | fit: {fit_val} | img: {img_val}")
