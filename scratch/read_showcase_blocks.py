import os

composables = [
    'frontend/website/composables/useNokCroppingProduct.ts',
    'frontend/website/composables/useNokGentengProduct.ts',
    'frontend/website/composables/useNokBulatProduct.ts',
    'frontend/website/composables/useNokAtapStandartProduct.ts',
    'frontend/website/composables/useNokAtapLengkungProduct.ts',
    'frontend/website/composables/useNokSpcProduct.ts',
    'frontend/website/composables/useTurbinVentilatorProduct.ts'
]

for c in composables:
    content = open(c, encoding='utf-8').read()
    idx1 = content.find('showcaseItems')
    idx2 = content.find('features:', idx1)
    if idx2 == -1:
        idx2 = content.find('const features', idx1)
    print(f'=== {os.path.basename(c)} ===')
    print(content[idx1:idx2])
