import glob
import re

files = glob.glob('frontend/website/scratch/roofing_atap/*.html')
for f in files:
    with open(f, 'r', encoding='utf-8', errors='ignore') as fp:
        c = fp.read()
    # find "Gambar Teknis" case-insensitive
    matches = [m.start() for m in re.finditer(r'gambar\s*teknis', c, re.I)]
    print(f"=== {f} (Found {len(matches)}) ===")
    for idx in matches:
        snippet = c[max(0, idx-250):min(len(c), idx+350)]
        # clean extra tags for readability
        print("  SNIPPET:", snippet.replace('\n', ' '))
