import re
import os

# Mapping: composable file -> hero local path
# heroBgImage AND technicalBannerBg both get updated
COMPOSABLE_HERO_MAP = {
    'useEcoclipProduct.ts': '/assets/roofing-walling/atap/hero/hero-ecolip.png',
    'useEcosnapProduct.ts': '/assets/roofing-walling/atap/hero/hero-ecosnap.png',
    'useEcospanProduct.ts': '/assets/roofing-walling/atap/hero/hero-ecospan.png',
    'useEcotrimProduct.ts': '/assets/roofing-walling/atap/hero/hero-ecotrim.png',
    'useEconineProduct.ts': '/assets/roofing-walling/atap/hero/hero-econine.png',
    'useGelombangBulatProduct.ts': '/assets/roofing-walling/atap/hero/hero-gelombang-bulat.png',
    'useKr3Product.ts': '/assets/roofing-walling/atap/hero/hero-kr3.png',
    'useKr5Product.ts': '/assets/roofing-walling/atap/hero/hero-kr5.jpg',
    'useTrimlockProduct.ts': '/assets/roofing-walling/atap/hero/hero-trimlock.png',
    'useKr9Product.ts': '/assets/roofing-walling/atap/hero/hero-kr9-kr10-kr12.png',
    'useKr10Product.ts': '/assets/roofing-walling/atap/hero/hero-kr10.png',
    'useKr12Product.ts': '/assets/roofing-walling/atap/hero/hero-kr12.png',
    'useAtapLengkungProduct.ts': '/assets/roofing-walling/atap/hero/hero-atap-lengkung.png',
    'useLengkungFloraProduct.ts': '/assets/roofing-walling/atap/hero/hero-lengkung-flora.png',
    'useUpvcProduct.ts': '/assets/roofing-walling/atap/hero/hero-upvc.png',
    'useAircladProduct.ts': '/assets/roofing-walling/atap/hero/hero-airclad.png',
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
    
    # Replace heroBgImage value
    content = re.sub(
        r"heroBgImage:\s*'[^']*'",
        f"heroBgImage: '{new_hero_path}'",
        content
    )
    
    # Replace technicalBannerBg value (if it also references the same generic hero)
    content = re.sub(
        r"technicalBannerBg:\s*'/assets/img/produk/hero-banner\.webp'",
        f"technicalBannerBg: '{new_hero_path}'",
        content
    )
    
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'[UPDATED] {filename} -> {new_hero_path}')
    else:
        print(f'[NO CHANGE] {filename}')

print('\nDone!')
