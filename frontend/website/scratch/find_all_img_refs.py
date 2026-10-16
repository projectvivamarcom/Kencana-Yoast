import os
import re

img_refs = set()
for root, dirs, files in os.walk('frontend/website'):
    if any(skip in root for skip in ['node_modules', '.git', '.nuxt', '.output', 'dist', 'scratch']):
        continue
    for f in files:
        if f.endswith(('.vue', '.ts', '.js')):
            p = os.path.join(root, f)
            with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
                content = fp.read()
                matches = re.findall(r'[\'"](/assets/[^\'"]+\.(?:png|webp|jpg|jpeg))[\'"]', content)
                for m in matches:
                    img_refs.add((m, os.path.relpath(p, 'frontend/website')))

print(f'Total referenced images: {len(img_refs)}')
structural_refs = sorted(set(r[0] for r in img_refs if any(k in r[0] for k in ['struktural', 'home', 'talang', 'greenhouse', 'pendukung'])))
for r in structural_refs:
    # Find files referencing this
    files_using = [r_item[1] for r_item in img_refs if r_item[0] == r]
    print(f'{r}  --> used in: {", ".join(files_using[:2])}')
