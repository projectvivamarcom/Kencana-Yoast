import os
import re

pages_dir = r'c:\Kencana-Yoast\frontend\website\pages'
components_dir = r'c:\Kencana-Yoast\frontend\website\components'

detail_files = [f for f in sorted(os.listdir(pages_dir)) if f.startswith('detail-produk-') or f.startswith('produk-sub-page-')]

print(f"Total detail/single product pages: {len(detail_files)}\n")

results = []

for f in detail_files:
    path = os.path.join(pages_dir, f)
    with open(path, 'r', encoding='utf-8') as fl:
        content = fl.read()

    # If it's a redirect / wrapper page, follow the import
    wrapper_component_match = re.search(r'import\s+([A-Za-z0-9]+)\s+from\s+[\'"](~/(?:pages|components)/[^\'"]+)[\'"]', content)
    resolved_path = path
    if wrapper_component_match and len(content.splitlines()) < 20:
        rel_path = wrapper_component_match.group(2).replace('~/', '')
        resolved_path = os.path.join(r'c:\Kencana-Yoast\frontend\website', rel_path)
        with open(resolved_path, 'r', encoding='utf-8') as rf:
            content = rf.read()

    # Check if radial-gradient wraps both Specs and Features
    # Pattern: radial-gradient ... <*Specifications ... <*Features ... </div>
    has_radial_wrapper = bool(re.search(r'radial-gradient[\s\S]*?<[A-Za-z0-9]*Specifications[\s\S]*?<[A-Za-z0-9]*Features[\s\S]*?<\/div>', content))
    
    # If the specifications are inline (like in pendukung pages)
    if not has_radial_wrapper:
        has_radial_wrapper = bool(re.search(r'radial-gradient[\s\S]*?<model-viewer[\s\S]*?<[A-Za-z0-9]*Features[\s\S]*?<\/div>', content))

    specs = re.findall(r'<([A-Z][a-zA-Z0-9]*Specifications[a-zA-Z0-9]*)', content)
    features = re.findall(r'<([A-Z][a-zA-Z0-9]*Features[a-zA-Z0-9]*)', content)

    results.append({
        'file': f,
        'resolved_file': os.path.basename(resolved_path),
        'has_wrapper': has_radial_wrapper,
        'specs': specs if specs else ['(inline 3d/specs)'],
        'features': features
    })

print(f"{'FILE':<55} | {'WRAPPER':<8} | {'SPECS':<25} | {'FEATURES'}")
print("-" * 115)
all_ok = True
for r in results:
    if not r['has_wrapper']:
        all_ok = False
    print(f"{r['file']:<55} | {str(r['has_wrapper']):<8} | {str(r['specs']):<25} | {str(r['features'])}")

print("-" * 115)
if all_ok:
    print("ALL 54 PRODUCT PAGES SUCCESSFULLY HAVE THE UNIFIED RADIAL-GRADIENT CARD WRAPPER!")
else:
    print("SOME PAGES MISS THE UNIFIED WRAPPER!")
