with open('frontend/website/composables/useUpvcProduct.ts', 'r', encoding='utf-8') as f:
    text = f.read()
    idx = text.find('showcaseItems')
    print(text[idx:idx+600])
