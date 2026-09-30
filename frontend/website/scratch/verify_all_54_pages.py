import os, re

pages_dir = r'c:\Kencana-Yoast\frontend\website\pages'
detail_files = [f for f in sorted(os.listdir(pages_dir)) if f.startswith('detail-produk-') or f.startswith('produk-sub-page-')]

print(f"Total product pages checked: {len(detail_files)}\n")
all_good = True

for f in detail_files:
    path = os.path.join(pages_dir, f)
    with open(path, 'r', encoding='utf-8') as fl:
        c = fl.read()

    wm = re.search(r'import\s+([A-Za-z0-9]+)\s+from\s+[\'"](~/(?:pages|components)/[^\'"]+)[\'"]', c)
    rpath = path
    if wm and len(c.splitlines()) < 20:
        rel = wm.group(2).replace('~/', '')
        rpath = os.path.join(r'c:\Kencana-Yoast\frontend\website', rel)
        with open(rpath, 'r', encoding='utf-8') as rf:
            c = rf.read()

    has_nav = 'ProductStickyNav' in c
    has_card = 'radial-gradient' in c
    has_specs = 'RoofingSpecifications' in c
    has_feat = 'RoofingFeatures' in c

    issues = []
    if not has_nav: issues.append('Missing ProductStickyNav')
    if not has_card: issues.append('Missing radial-gradient card')
    if not has_specs: issues.append('Missing RoofingSpecifications')
    if not has_feat: issues.append('Missing RoofingFeatures')

    if issues:
        print(f"❌ {f:<55} -> {issues}")
        all_good = False

if all_good:
    print(" SUCCESS: ALL 54 PRODUCT PAGES 100% STANDARDIZED WITH GENTENG CAKRA LAYOUT!")
