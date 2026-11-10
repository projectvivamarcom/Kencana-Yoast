with open('frontend/website/components/product/ecoclip/EcoclipIntroSection.vue', 'r', encoding='utf-8') as f:
    text = f.read()

for kw in ['ZoomIn', 'Perbesar', 'zoom']:
    print(f'EcoclipIntroSection: {kw} = {text.count(kw)}')
