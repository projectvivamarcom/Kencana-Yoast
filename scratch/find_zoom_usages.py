with open('frontend/website/components/product/roofing/RoofingIntroSection.vue', 'r', encoding='utf-8') as f:
    text = f.read()

keywords = ['ZoomIn', 'Perbesar', 'activeModalItem', 'ShowcaseZoomModal', 'cursor-pointer']
for kw in keywords:
    count = text.count(kw)
    print(f'{kw}: {count} occurrences')
