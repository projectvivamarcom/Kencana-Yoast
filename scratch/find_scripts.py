import urllib.request
import re

try:
    req = urllib.request.Request('http://localhost:3000/detail-produk-roofingwailing-atap-kr5-750', headers={'User-Agent': 'Mozilla/5.0'})
    res = urllib.request.urlopen(req)
except urllib.error.HTTPError as e:
    html = e.read().decode('utf-8')
    scripts = re.findall(r'<script[^>]*>(.*?)</script>', html, re.DOTALL)
    print(f'Found {len(scripts)} scripts')
    for s in scripts:
        if 'stack' in s or 'message' in s or 'Vite' in s:
            print('Script with stack/message/Vite (len', len(s), '):', s[:500])
