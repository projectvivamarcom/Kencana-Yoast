import re

for name in ['Cakra', 'Klasik', 'Rocky', 'ToraTora']:
    p = f'frontend/website/composables/useGenteng{name}Product.ts'
    try:
        t = open(p, encoding='utf-8').read()
        idx = t.find('showcaseItems')
        print(f'=== {name} ===')
        print(t[idx:idx+600])
    except Exception as e:
        print(f'{name}: {e}')
