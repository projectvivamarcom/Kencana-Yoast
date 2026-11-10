import os

composables = [
    'frontend/website/composables/useGreenhouseProduct.ts',
    'frontend/website/composables/useKanalCProduct.ts',
    'frontend/website/composables/useRengProduct.ts',
    'frontend/website/composables/useShadowLineProduct.ts'
]

for c in composables:
    content = open(c, encoding='utf-8').read()
    print(f'=== {os.path.basename(c)} ===')
    idx = content.find('showcaseItems')
    if idx == -1:
        idx = content.find('introCards')
    if idx != -1:
        print(content[idx:idx+1200])
    else:
        print('NO showcaseItems or introCards!')
