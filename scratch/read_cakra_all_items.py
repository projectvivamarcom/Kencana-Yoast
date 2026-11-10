with open('frontend/website/composables/useGentengCakraProduct.ts', 'r', encoding='utf-8') as f:
    text = f.read()
    idx = text.find('showcaseItems')
    print(text[idx:idx+1400])
