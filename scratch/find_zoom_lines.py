with open('frontend/website/components/product/roofing/RoofingIntroSection.vue', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if any(k in line for k in ['ZoomIn', 'Perbesar', 'activeModalItem', 'cursor-pointer', 'modal']):
        print(f'{i+1}: {line.strip()}')
