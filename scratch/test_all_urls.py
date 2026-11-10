import urllib.request

urls = [
    'http://localhost:3000/detail-produk-roofing-wailing-atap-ecosnap',
    'http://localhost:3000/detail-produk-roofingwailing-atap-ecospan-7501000',
    'http://localhost:3000/detail-produk-roofing-wailing-atap-trimlock',
    'http://localhost:3000/detail-produk-roofingwailing-atap-kr5-750',
    'http://localhost:3000/detail-produk-roofingwailing-atap-kr3-760',
    'http://localhost:3000/detail-produk-roofingwailing-atap-ecotrim-1060',
    'http://localhost:3000/detail-produk-roofingwailing-atap-econine',
    'http://localhost:3000/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930',
    'http://localhost:3000/detail-produk-roofing-wailing-atap-kr12-930',
    'http://localhost:3000/detail-produk-roofingwailing-atap-upvc',
    'http://localhost:3000/detail-produk-roofingwailing-atap-ecolip',
    'http://localhost:3000/produk-roofing-wailling-atap'
]

for u in urls:
    try:
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        res = urllib.request.urlopen(req, timeout=10)
        html = res.read().decode('utf-8')
        print(f'{res.status} OK: {u} (len={len(html)})')
    except Exception as e:
        print(f'ERR {u}: {e}')
