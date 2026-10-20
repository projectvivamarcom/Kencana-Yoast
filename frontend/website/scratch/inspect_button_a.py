import glob
import re

files = glob.glob('frontend/website/scratch/roofing_atap/*.html')
for f in files:
    with open(f, 'r', encoding='utf-8', errors='ignore') as fp:
        c = fp.read()
    # find <a ...> that contains "Gambar Teknis"
    m = re.search(r'<a[^>]+>[\s\S]*?Gambar\s*Teknis[\s\S]*?</a>', c, re.I)
    if m:
        # just print the open tag <a ...>
        open_tag = re.search(r'<a[^>]+>', m.group(0))
        print(f"{f:50} -> {open_tag.group(0)}")
