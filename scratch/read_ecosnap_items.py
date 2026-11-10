with open('frontend/website/composables/useEcosnapProduct.ts', 'r', encoding='utf-8') as f:
    text = f.read()
    idx = text.find('showcaseItems: RoofingShowcaseItem[]')
    print(text[idx:idx+800])
