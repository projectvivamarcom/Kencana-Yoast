import urllib.request
import re

urls = [
    'http://localhost:3000/detail-produk-struktural-green-house-spring-clip',
    'http://localhost:3000/detail-produk-struktural-rangka-atap-kanal-c',
    'http://localhost:3000/detail-produk-struktural-rangka-atap-reng'
]

for u in urls:
    name = u.split('/')[-1]
    print(f'=== {name} ===')
    req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode('utf-8')
        imgs = re.findall(r'<img[^>]+src=[\'"]([^\'"]+)[\'"]', html)
        showcase_imgs = [s for s in imgs if 'showcase' in s or 'spring-clip-detail' in s]
        for s in showcase_imgs:
            print(f'  IMG: {s}')
        has_perbesar = 'Perbesar Detail' in html
        print(f'  Contains "Perbesar Detail": {has_perbesar}')
