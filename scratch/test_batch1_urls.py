import urllib.request

urls = [
    'http://localhost:3000/detail-produk-roofing-wailing-atap-ecosnap',
    'http://localhost:3000/detail-produk-roofingwailing-atap-ecospan-7501000',
    'http://localhost:3000/detail-produk-roofing-wailing-atap-trimlock',
    'http://localhost:3000/detail-produk-roofingwailing-atap-kr5-750',
    'http://localhost:3000/detail-produk-roofingwailing-atap-kr3-760'
]

for u in urls:
    try:
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        res = urllib.request.urlopen(req, timeout=10)
        html = res.read().decode('utf-8')
        print(f'{res.status} OK: {u} (len={len(html)})')
    except Exception as e:
        print(f'ERR {u}: {e}')
