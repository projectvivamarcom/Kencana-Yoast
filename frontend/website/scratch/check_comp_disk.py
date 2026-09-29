import os

components = [
    r'c:\Kencana-Yoast\frontend\website\components\product\roofing\RoofingSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\ProductSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\ecoclip\EcoclipSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\LouvreSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\ParaParaSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\greenhouse\GreenhouseSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\partisi\PartisiSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\pintu\PintuSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\pipa-galvanis\PipaGalvanisSpecifications.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\pendukung\TalangProductPage.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\pendukung\BautProductPage.vue',
    r'c:\Kencana-Yoast\frontend\website\components\product\pendukung\InsulasiProductPage.vue',
]

for c in components:
    with open(c, 'r', encoding='utf-8') as f:
        t = f.read()
    print(os.path.basename(c), '-> len:', len(t), 'has v-if="materialName":', 'v-if="materialName"' in t)
