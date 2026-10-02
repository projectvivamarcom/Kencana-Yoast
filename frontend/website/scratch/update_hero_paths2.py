import re
import os

# Updated mapping based on what was actually downloaded
COMPOSABLE_HERO_MAP = {
    'useEcoclipProduct.ts': '/assets/roofing-walling/atap/hero/hero-ecolip.png',
    'useEcosnapProduct.ts': '/assets/roofing-walling/atap/hero/hero-ecosnap.png',
    'useEcospanProduct.ts': '/assets/roofing-walling/atap/hero/hero-ecospan.png',
    'useEcotrimProduct.ts': '/assets/roofing-walling/atap/hero/hero-ecotrim.jpg',
    'useEconineProduct.ts': '/assets/roofing-walling/atap/hero/hero-econine.webp',
    'useGelombangBulatProduct.ts': '/assets/roofing-walling/atap/hero/hero-gelombang-bulat.webp',
    'useKr3Product.ts': '/assets/roofing-walling/atap/hero/hero-kr3.webp',
    'useKr5Product.ts': '/assets/roofing-walling/atap/hero/hero-kr5.png',
    'useTrimlockProduct.ts': '/assets/roofing-walling/atap/hero/hero-trimlock.webp',
    'useKr9Product.ts': '/assets/roofing-walling/atap/hero/hero-kr9-kr10-kr12.png',
    'useKr10Product.ts': '/assets/roofing-walling/atap/hero/hero-kr10.png',
    'useKr12Product.ts': '/assets/roofing-walling/atap/hero/hero-kr12.png',
    'useAtapLengkungProduct.ts': '/assets/roofing-walling/atap/hero/hero-atap-lengkung.webp',
    'useLengkungFloraProduct.ts': '/assets/roofing-walling/atap/hero/hero-lengkung-flora.webp',
    'useUpvcProduct.ts': '/assets/roofing-walling/atap/hero/hero-upvc.png',
    'useAircladProduct.ts': '/assets/roofing-walling/atap/hero/hero-airclad.webp',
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
    
    # Replace heroBgImage value (regardless of current value)
    content = re.sub(
        r"heroBgImage:\s*'[^']*'",
        f"heroBgImage: '{new_hero_path}'",
        content
    )
    
    # Replace technicalBannerBg value (replace any /assets/... path)
    content = re.sub(
        r"technicalBannerBg:\s*'[^']*'",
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
