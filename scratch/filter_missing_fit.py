import os
import re

composables_dir = 'frontend/website/composables'
missing_fit_files = []

for fname in sorted(os.listdir(composables_dir)):
    if not fname.endswith('.ts'):
        continue
    fpath = os.path.join(composables_dir, fname)
    with open(fpath, 'r', encoding='utf-8') as f:
        content = f.read()
    if 'showcaseItems' in content:
        blocks = re.findall(r'\{[^{}]*image:[^{}]*\}', content, re.DOTALL)
        has_missing = False
        for b in blocks:
            if "fit:" not in b and "image:" in b:
                has_missing = True
                break
        if has_missing:
            missing_fit_files.append(fname)

print("Files with missing fit in showcaseItems:")
for f in missing_fit_files:
    print(f" - {f}")
