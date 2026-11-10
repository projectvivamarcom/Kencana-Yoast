import os, json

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
    base = os.path.basename(c)
    print(f'==============================')
    print(f'=== {base} ===')
    content = open(c, encoding='utf-8').read()
    # Find showcaseItems block
    idx = content.find('showcaseItems')
    if idx != -1:
        # print the next ~60 lines
        lines = content[idx:idx+2500].splitlines()
        for l in lines[:45]:
            print(l)
