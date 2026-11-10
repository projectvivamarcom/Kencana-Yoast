for name in ['cakra', 'klasik', 'rocky', 'tora-tora']:
    p = f'frontend/website/pages/detail-produk-roofing-wailing-genteng-genteng-{name}.vue'
    try:
        t = open(p, encoding='utf-8').read()
        print(f'=== {name} ===')
        # check which intro section component it uses
        for line in t.splitlines():
            if 'IntroSection' in line:
                print(' ', line.strip())
    except Exception as e:
        print(f'{name}: {e}')
