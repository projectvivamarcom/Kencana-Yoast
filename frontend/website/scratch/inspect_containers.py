import glob

files = [
    'frontend/website/components/product/roofing/RoofingSpecifications.vue',
    'frontend/website/components/product/ProductSpecifications.vue',
    'frontend/website/components/product/LouvreSpecifications.vue',
    'frontend/website/components/product/ParaParaSpecifications.vue',
    'frontend/website/components/product/ParaParaHangerSpecSection.vue',
    'frontend/website/components/product/ParaParaProfileSpecSection.vue',
    'frontend/website/components/product/roofing-atap/RoofingAtapSpecifications.vue',
    'frontend/website/components/product/ecoclip/EcoclipSpecifications.vue',
    'frontend/website/components/product/greenhouse/GreenhouseSpecifications.vue',
    'frontend/website/components/product/partisi/PartisiSpecifications.vue',
]

for fp in files:
    try:
        with open(fp, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        print('==============================')
        print('FILE:', fp)
        for idx, l in enumerate(lines):
            if '<model-viewer' in l:
                for k in range(max(0, idx-10), min(len(lines), idx+10)):
                    print(f'{k+1}: {lines[k]}', end='')
                break
    except Exception as e:
        print('Error:', e)

