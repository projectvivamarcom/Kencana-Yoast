with open('frontend/website/composables/useEcoclipProduct.ts', 'r', encoding='utf-8') as f:
    text = f.read()
    print('showcaseItems in useEcoclipProduct:', 'showcaseItems' in text)
    if 'showcaseItems' in text:
        idx = text.find('showcaseItems')
        print(text[idx:idx+500])
