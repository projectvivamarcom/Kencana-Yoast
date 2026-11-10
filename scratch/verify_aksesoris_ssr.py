import urllib.request, re

urls = [
    'http://localhost:3000/detail-produk-roofing-wailing-aksesoris-nokcropping',
    'http://localhost:3000/detail-produk-struktural-atap-nok-genteng',
    'http://localhost:3000/detail-produk-roofing-wailing-aksesoris-nokbulat',
    'http://localhost:3000/detail-produk-struktural-atap-nok-atap-standart',
    'http://localhost:3000/detail-produk-roofing-wailing-aksesoris-atap-lengkung',
    'http://localhost:3000/detail-produk-struktural-atap-nok-spc',
    'http://localhost:3000/detail-produk-struktural-atap-turbin-ventilator',
    'http://localhost:3000/sub-produk-roofing-wailling-aksesoris'
]

print('=== Verifying SSR for Aksesoris Pages ===')
for u in urls:
    try:
        req = urllib.request.urlopen(u)
        status = req.status
        html = req.read().decode('utf-8')
        slug = u.split('/')[-1]
        
        # Check showcase cards in detail pages
        if 'detail-produk' in u:
            cards = re.findall(r'[\w\-]+-showcase-card\d\.webp', html)
            has_zoom_badge = 'Perbesar Detail' in html
            print(f'{status} OK: {slug} | Cards: {len(set(cards))} found ({set(cards)}) | Zoom badge: {has_zoom_badge}')
        else:
            print(f'{status} OK: {slug} (Hub page)')
    except Exception as e:
        print(f'ERROR {u}: {e}')
