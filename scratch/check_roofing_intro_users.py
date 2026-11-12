import os
import re

pages_dir = 'frontend/website/pages'
comp_dir = 'frontend/website/components'

files_using_roofing_intro = []
for root_dir in [pages_dir, comp_dir]:
    for root, _, files in os.walk(root_dir):
        for f in files:
            if not f.endswith('.vue'): continue
            p = os.path.join(root, f)
            with open(p, 'r', encoding='utf-8') as fp:
                c = fp.read()
            if 'RoofingIntroSection' in c and '<RoofingIntroSection' in c:
                m_comp = re.search(r'use([A-Za-z0-9]+)Product', c)
                comp_name = f'use{m_comp.group(1)}Product.ts' if m_comp else 'INLINE/OTHER'
                m_fit = re.search(r'image-?fit\s*=\s*[\'"]([^\'"]+)[\'"]', c, re.IGNORECASE)
                fit_prop = m_fit.group(1) if m_fit else 'default'
                has_items = 'showcase-items' in c
                files_using_roofing_intro.append((f, comp_name, has_items, fit_prop))

for f, comp, has_items, fit_prop in sorted(files_using_roofing_intro):
    print(f'{f} -> {comp} | has_items={has_items} | fit_prop={fit_prop}')
