import urllib.request

urls = [
    'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-cakra',
    'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-klasik',
    'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-rocky',
    'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-tora-tora',
    'http://localhost:3000/sub-produk-roofing-wailling-genteng'
]

for u in urls:
    try:
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        res = urllib.request.urlopen(req, timeout=10)
        html = res.read().decode('utf-8')
        print(f'{res.status} OK: {u} (len={len(html)})')
        # Check that no "Perbesar" exists in html
        has_perbesar = 'Perbesar' in html
        if has_perbesar:
            print(f'  WARNING: {u} has "Perbesar" text!')
    except Exception as e:
        print(f'ERR {u}: {e}')
