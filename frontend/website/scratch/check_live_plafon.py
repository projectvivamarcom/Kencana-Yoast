import urllib.request
import re

url = 'https://kencanaindonesia.co.id/produk-sub-struktural-rangka-plafon/'
try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
        matches = set(re.findall(r'https?://[^\s"\'<>]+\.(?:png|jpg|webp)', html))
        for m in sorted(matches):
            if any(k in m.lower() for k in ['wall', 'plafon', 'furing', 'hollow', 'shadow']):
                print(m)
except Exception as e:
    print('Error:', e)
