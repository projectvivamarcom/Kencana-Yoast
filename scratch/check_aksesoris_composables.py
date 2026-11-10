import re, os, glob

pages = [
    'frontend/website/pages/detail-produk-roofing-wailing-aksesoris-nokcropping.vue',
    'frontend/website/pages/detail-produk-struktural-atap-nok-genteng.vue',
    'frontend/website/pages/detail-produk-roofing-wailing-aksesoris-nokbulat.vue',
    'frontend/website/pages/detail-produk-struktural-atap-nok-atap-standart.vue',
    'frontend/website/pages/detail-produk-roofing-wailing-aksesoris-atap-lengkung.vue',
    'frontend/website/pages/detail-produk-struktural-atap-nok-spc.vue',
    'frontend/website/pages/detail-produk-struktural-atap-turbin-ventilator.vue'
]

for p in pages:
    base = os.path.basename(p)
    content = open(p, encoding='utf-8').read()
    print(f'=== {base} ===')
    for line in content.splitlines():
        if 'use' in line and 'Product' in line and 'import' in line:
            print(' ', line.strip())
