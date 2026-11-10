import urllib.request
import re, json

try:
    req = urllib.request.Request('http://localhost:3000/detail-produk-roofingwailing-atap-kr5-750', headers={'User-Agent': 'Mozilla/5.0'})
    res = urllib.request.urlopen(req)
except urllib.error.HTTPError as e:
    html = e.read().decode('utf-8')
    m = re.search(r'<script type="application/json" id="__NUXT_DATA__"[^>]*>(.*?)</script>', html)
    if m:
        data = json.loads(m.group(1))
        print('NUXT DATA (first 30 items):')
        for i, it in enumerate(data[:40]):
            print(f'[{i}] = {it}')
