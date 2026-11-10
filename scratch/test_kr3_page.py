import urllib.request

url = 'http://localhost:3000/detail-produk-roofingwailing-atap-kr3-760'
try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    res = urllib.request.urlopen(req, timeout=10)
    html = res.read().decode('utf-8')
    print(f'STATUS: {res.status} OK (len={len(html)})')
    # Check if "Perbesar" exists in html
    print('Contains "Perbesar":', 'Perbesar' in html)
    print('Contains "Zoom Detail":', 'Zoom Detail' in html)
    print('Contains "kr3-showcase-card3-dayaalir.webp":', 'kr3-showcase-card3-dayaalir.webp' in html)
except Exception as e:
    print('ERROR:', e)
