import glob
import re
import os

files = glob.glob('frontend/website/scratch/**/*.html', recursive=True)
for f in files:
    with open(f, 'r', encoding='utf-8', errors='ignore') as fp:
        html = fp.read()
    
    # search for Gambar Teknis or angle-double-right link
    matches = re.findall(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>[\s\S]*?(?:gambar\s*teknis|e-fas-angle-double-right)[\s\S]*?</a>', html, re.I)
    # also search inverted: where text/icon is before or after
    matches2 = re.findall(r'<a[^>]*class="[^"]*elementor-button[^"]*"[^>]+href=["\']([^"\']+)["\'][^>]*>', html, re.I)
    
    print(f"=== {f} ===")
    found = set()
    for m in matches:
        found.add(m)
    for m in matches2:
        if any(term in m.lower() for term in ['spek', 'detail', 'spesifikasi', '2d', 'drawing']):
            found.add(m)
    for u in sorted(found):
        print("  BUTTON LINK ->", u)
