with open('frontend/website/components/product/roofing/RoofingIntroSection.vue', 'r', encoding='utf-8') as f:
    text = f.read()

idx_start = text.find('<!-- 2. Interactive Feature Showcase Section')
print(text[idx_start:])
