import re

composables = [
    'frontend/website/composables/useNokCroppingProduct.ts',
    'frontend/website/composables/useNokGentengProduct.ts',
    'frontend/website/composables/useNokBulatProduct.ts',
    'frontend/website/composables/useNokAtapStandartProduct.ts',
    'frontend/website/composables/useNokAtapLengkungProduct.ts',
    'frontend/website/composables/useNokSpcProduct.ts',
    'frontend/website/composables/useTurbinVentilatorProduct.ts'
]

for c_path in composables:
    content = open(c_path, encoding='utf-8').read()
    
    # In each showcaseItems array, find items and append fit: 'cover' if not already present
    # An item ends with `imageAlt: '...'` followed by `\n    }`
    def add_fit(match):
        block = match.group(0)
        if 'fit:' in block:
            return block
        return block.replace(match.group(1), match.group(1) + ",\n      fit: 'cover'")

    new_content = re.sub(r"(imageAlt:\s*['\"][^'\"]+['\"])(\s*\n\s*\})", r"\1,\n      fit: 'cover'\2", content)
    
    if new_content != content:
        open(c_path, 'w', encoding='utf-8').write(new_content)
        print(f'Updated {c_path}: added fit: \'cover\'')
    else:
        print(f'No change needed for {c_path}')
