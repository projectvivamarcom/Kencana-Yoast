with open('frontend/website/components/product/ecoclip/EcoclipIntroSection.vue', 'r', encoding='utf-8') as f:
    text = f.read()
    idx = text.find('showcase')
    print(text[idx:idx+1500])
