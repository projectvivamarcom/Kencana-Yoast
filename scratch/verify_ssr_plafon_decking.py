import urllib.request
import re

urls = [
    'http://localhost:3000/detail-produk-struktural-rangka-plafon-hollow',
    'http://localhost:3000/detail-produk-struktural-rangka-plafon-furing',
    'http://localhost:3000/detail-produk-struktural-rangka-plafon-wall-angle',
    'http://localhost:3000/detail-produk-struktural-rangka-atap-shadow-line',
    'http://localhost:3000/detail-produk-struktural-struktural-decking-ecodeck',
    'http://localhost:3000/detail-produk-struktural-struktural-decking-ecodeck-nt',
    'http://localhost:3000/detail-produk-struktural-struktural-decking-kf-620',
    'http://localhost:3000/detail-produk-struktural-struktural-decking-endstop',
    'http://localhost:3000/detail-produk-struktural-struktural-decking-wiremesh',
    'http://localhost:3000/produk-sub-struktural-rangka-plafon',
    'http://localhost:3000/produk-sub-struktural-struktural-decking'
]

print("Verifying SSR for Rangka Plafon & Struktural Decking...")
for u in urls:
    name = u.split('/')[-1]
    try:
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as resp:
            status = resp.status
            html = resp.read().decode('utf-8')
            imgs = re.findall(r'<img[^>]+src=[\'"]([^\'"]+)[\'"]', html)
            showcase_imgs = [s for s in imgs if any(k in s for k in ['showcase', 'part-', 'wiremesh'])]
            has_perbesar = 'Perbesar Detail' in html
            print(f"[{status}] {name}")
            print(f"      Content length: {len(html)} bytes | Showcase images: {len(showcase_imgs)} | Perbesar badge: {'FOUND' if has_perbesar else 'CLEAN (None)'}")
    except Exception as e:
        print(f"[FAIL] {name}: {e}")
