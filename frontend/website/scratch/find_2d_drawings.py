import glob
import re

files = glob.glob('frontend/website/scratch/**/*.html', recursive=True)
for f in files:
    with open(f, 'r', encoding='utf-8', errors='ignore') as fp:
        html = fp.read()
    matches = set(re.findall(r'https?://[^\s"\'<>]*(?:2d|spek|spesifikasi|detail|pop-up|blueprint|dimensi|gambar)[^\s"\'<>]*(?:png|jpg|jpeg|webp)', html, re.I))
    if matches:
        print(f"=== {f} ===")
        for m in sorted(matches):
            if any(term in m.lower() for term in ['2d', 'drawing', 'dimensi', 'blueprint', 'pop-up']):
                print("  *", m)
            elif 'spek-2d' in m.lower():
                print("  !", m)
