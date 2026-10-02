import re
import os

COMPOSABLE_HERO_MAP = {
    'useGentengCakraProduct.ts': '/assets/roofing-walling/genteng/hero/hero-cakra.webp',
    'useGentengKlasikProduct.ts': '/assets/roofing-walling/genteng/hero/hero-klasik.webp',
    'useGentengRockyProduct.ts': '/assets/roofing-walling/genteng/hero/hero-rocky.webp',
    'useGentengToraToraProduct.ts': '/assets/roofing-walling/genteng/hero/hero-tora-tora.webp',
}

composables_dir = 'composables'

for filename, new_hero_path in COMPOSABLE_HERO_MAP.items():
    filepath = os.path.join(composables_dir, filename)
    if not os.path.exists(filepath):
        print(f'[SKIP] {filename} - file not found')
        continue
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original = content
    
    content = re.sub(r"heroBgImage:\s*'[^']*'", f"heroBgImage: '{new_hero_path}'", content)
    content = re.sub(r"technicalBannerBg:\s*'[^']*'", f"technicalBannerBg: '{new_hero_path}'", content)
    
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'[UPDATED] {filename} -> {new_hero_path}')
    else:
        print(f'[NO CHANGE] {filename}')

print('\nDone!')
