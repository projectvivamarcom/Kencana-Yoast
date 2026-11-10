for name in ['Cakra', 'Klasik', 'Rocky', 'ToraTora']:
    p = f'frontend/website/composables/useGenteng{name}Product.ts'
    t = open(p, encoding='utf-8').read()
    idx = t.find('showcaseItems: RoofingShowcaseItem[]')
    end = t.find('const features:', idx)
    if end == -1:
        end = t.find('const keyMetrics', idx)
    print(f'*** {name.upper()} ***')
    print(t[idx:end].strip())
