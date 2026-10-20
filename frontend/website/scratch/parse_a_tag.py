import glob
import re

files = glob.glob('frontend/website/scratch/roofing_atap/*.html')
for f in files:
    with open(f, 'r', encoding='utf-8', errors='ignore') as fp:
        c = fp.read()
    
    idx = 0
    while True:
        pos = c.lower().find('gambar teknis', idx)
        if pos == -1:
            break
        # find the enclosing <a> tag
        a_start = c.rfind('<a ', 0, pos)
        a_end = c.find('>', a_start)
        tag = c[a_start:a_end+1]
        print(f"{f.split('/')[-1]} => {tag}")
        idx = pos + 13
