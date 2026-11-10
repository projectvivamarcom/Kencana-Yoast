import urllib.request

try:
    req = urllib.request.Request('http://localhost:3000/detail-produk-roofingwailing-atap-kr5-750', headers={'User-Agent': 'Mozilla/5.0'})
    res = urllib.request.urlopen(req)
    print(res.read().decode('utf-8')[:1000])
except urllib.error.HTTPError as e:
    print('HTTP ERROR:', e.code)
    print(e.read().decode('utf-8')[:2000])
except Exception as e:
    print('EXCEPTION:', e)
