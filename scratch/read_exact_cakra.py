with open('frontend/website/composables/useGentengCakraProduct.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if 'showcaseItems' in l:
        for j in range(i-2, i+35):
            print(f'{j+1}: {repr(lines[j])}')
        break
