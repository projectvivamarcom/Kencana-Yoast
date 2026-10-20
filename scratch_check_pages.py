import glob
import re

pages = glob.glob('frontend/website/pages/**/*.vue', recursive=True)
for p in pages:
    with open(p, 'r', encoding='utf-8') as f:
        content = f.read()
    mains = re.findall(r'<main[^>]*>', content)
    for m in mains:
        if '1280px' in m:
            print(f"{p}: {m}")

