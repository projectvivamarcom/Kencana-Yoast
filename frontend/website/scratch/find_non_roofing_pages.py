import os, re

pages_dir = r'c:\Kencana-Yoast\frontend\website\pages'
detail_files = [f for f in sorted(os.listdir(pages_dir)) if f.startswith('detail-produk-') or f.startswith('produk-sub-page-')]

print(f"Total detail pages: {len(detail_files)}\n")

non_roofing = []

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

    has_roofing_specs = '<RoofingSpecifications' in c
    has_roofing_features = '<RoofingFeatures' in c

    if not (has_roofing_specs and has_roofing_features):
        specs = re.findall(r'<([A-Z][a-zA-Z0-9]*Specifications[a-zA-Z0-9]*)', c)
        feat = re.findall(r'<([A-Z][a-zA-Z0-9]*Features[a-zA-Z0-9]*)', c)
        has_model_viewer = '<model-viewer' in c
        non_roofing.append({
            'page': f,
            'resolved': os.path.basename(rpath),
            'specs': specs if specs else (['model-viewer'] if has_model_viewer else []),
            'feat': feat,
            'has_roofing_specs': has_roofing_specs,
            'has_roofing_features': has_roofing_features
        })

print(f"{'FILE':<55} | {'SPECS':<25} | {'FEATURES'}")
print("-" * 105)
for nr in non_roofing:
    print(f"{nr['page']:<55} | {str(nr['specs']):<25} | {str(nr['feat'])}")

print(f"\nTotal non-standardized: {len(non_roofing)}")
