import os

pages_dir = 'frontend/website/pages'
for f in sorted(os.listdir(pages_dir)):
    if f.startswith('detail-produk'):
        p = os.path.join(pages_dir, f)
        with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
            c = fp.read()
        has_acc_import = 'accessories' in c.lower() or 'roofingaccessories' in c.lower()
        has_acc_tag = '<roofingaccessories' in c.lower() or '<ecoclipaccessories' in c.lower() or '<productaccessories' in c.lower() or '<pipagalvanisaccessories' in c.lower()
        print(f"{f}: has_import={has_acc_import}, has_tag={has_acc_tag}")
