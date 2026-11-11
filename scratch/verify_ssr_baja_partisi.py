import urllib.request
import re

urls = [
    'http://localhost:3000/detail-produk-struktural-baja-berat-kanalum',
    'http://localhost:3000/detail-produk-struktural-baja-berat-cnp-baja-hitam',
    'http://localhost:3000/detail-produk-struktural-rangka-partisi-metal-stud',
    'http://localhost:3000/detail-produk-struktural-rangka-partisi-urunner',
    'http://localhost:3000/produk-sub-struktural-rangka-baja-berat',
    'http://localhost:3000/produk-sub-struktural-rangka-partisi'
]

print("Verifying SSR for Rangka Baja Berat & Rangka Partisi...")
for u in urls:
    name = u.split('/')[-1]
    try:
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as resp:
            status = resp.status
            html = resp.read().decode('utf-8')
            imgs = re.findall(r'<img[^>]+src=[\'"]([^\'"]+)[\'"]', html)
            showcase_imgs = [s for s in imgs if any(k in s for k in ['kanalum', 'cnp', 'metal-stud', 'u-runner'])]
            has_perbesar = 'Perbesar Detail' in html
            print(f"[{status}] {name}")
            print(f"      Content length: {len(html)} bytes")
            print(f"      Showcase images found: {len(showcase_imgs)}")
            for s in showcase_imgs[:3]:
                print(f"        - {s}")
            print(f"      'Perbesar Detail' badge: {'FOUND' if has_perbesar else 'CLEAN (None)'}")
    except Exception as e:
        print(f"[FAIL] {name}: {e}")
