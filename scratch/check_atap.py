import os
import re

composables = [
    'useKr5Product.ts',
    'useKr3Product.ts',
    'useKr9Product.ts',
    'useKr10Product.ts',
    'useKr12Product.ts',
    'useEcosnapProduct.ts',
    'useEcospanProduct.ts',
    'useEconineProduct.ts',
    'useEcotrimProduct.ts',
    'useEcoclipProduct.ts',
    'useTrimlockProduct.ts',
    'useGelombangBulatProduct.ts',
    'useAtapLengkungProduct.ts',
    'useLengkungFloraProduct.ts',
    'useAircladProduct.ts',
    'useUpvcProduct.ts'
]

for name in composables:
    path = 'frontend/website/composables/' + name
    if not os.path.exists(path):
        print(f'{name} DOES NOT EXIST')
        continue
    try:
        with open(path, 'r', encoding='utf-8') as f:
            lines = f.readlines()
    except:
        with open(path, 'r', encoding='cp1252') as f:
            lines = f.readlines()
    
    in_showcase = False
    items = []
    current_title = None
    current_img = None
    for line in lines:
        if 'showcaseItems' in line and ('[' in line or '=' in line):
            in_showcase = True
            continue
        if in_showcase:
            if ']' in line:
                in_showcase = False
                break
            m_t = re.search(r"title:\s*['\"`](.*?)['\"`]", line)
            if m_t:
                current_title = m_t.group(1)
            m_i = re.search(r"image:\s*['\"`](.*?)['\"`]", line)
            if m_i:
                current_img = m_i.group(1)
            if current_title and current_img:
                items.append((current_title, current_img))
                current_title = None
                current_img = None
    
    print(f'=== {name} ({len(items)} items) ===')
    for t, img in items:
        exists = os.path.exists('frontend/website/public' + img)
        print(f'  - {t}: {img} (exists: {exists})')

