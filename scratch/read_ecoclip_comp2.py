with open('frontend/website/composables/useEcoclipProduct.ts', 'r', encoding='utf-8') as f:
    text = f.read()
    idx = text.find('showcaseItems')
    print(text[idx:idx+800])
