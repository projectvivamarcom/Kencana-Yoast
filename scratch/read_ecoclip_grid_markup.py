with open('frontend/website/components/product/ecoclip/EcoclipIntroSection.vue', 'r', encoding='utf-8') as f:
    text = f.read()
    idx = text.find('showcaseItems.length >= 3')
    print(text[idx:idx+2500])
