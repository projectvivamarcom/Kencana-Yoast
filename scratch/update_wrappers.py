files = [
    'frontend/website/components/product/LouvreTechnicalBanner.vue',
    'frontend/website/components/product/ParaParaTechnicalBanner.vue',
    'frontend/website/components/product/pintu/PintuTechnicalBanner.vue',
    'frontend/website/components/product/ecoclip/EcoclipTechnicalBanner.vue',
    'frontend/website/components/product/greenhouse/GreenhouseTechnicalBanner.vue'
]

for filepath in files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace bgPosition: 'center' with bgPosition: ''
    if "bgPosition: 'center'" in content:
        content = content.replace("bgPosition: 'center'", "bgPosition: ''")
        with open(filepath, 'w', encoding='utf-8', newline='\n') as f:
            f.write(content)
        print(f"Updated {filepath}")
    else:
        print(f"No match in {filepath}")

