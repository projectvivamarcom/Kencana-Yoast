import re
import os

# Mapping composable file -> hero local path
COMPOSABLE_HERO_MAP = {
    'useNokBulatProduct.ts':       '/assets/roofing-walling/aksesoris/hero/hero-nok-bulat.webp',
    'useNokCroppingProduct.ts':    '/assets/roofing-walling/aksesoris/hero/hero-nok-cropping.webp',
    'useNokAtapLengkungProduct.ts':'/assets/roofing-walling/aksesoris/hero/hero-nok-atap-lengkung.webp',
    'useNokAtapStandartProduct.ts':'/assets/roofing-walling/aksesoris/hero/hero-nok-standart.webp',
    'useNokGentengProduct.ts':     '/assets/roofing-walling/aksesoris/hero/hero-nok-genteng.jpg',
    'useNokSpcProduct.ts':         '/assets/roofing-walling/aksesoris/hero/hero-nok-spc.webp',
    'useTurbinVentilatorProduct.ts':'/assets/roofing-walling/aksesoris/hero/hero-turbin-ventilator.webp',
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
