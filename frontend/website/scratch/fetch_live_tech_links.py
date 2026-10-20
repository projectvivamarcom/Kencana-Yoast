import urllib.request
import re
import urllib.parse
import json
import base64

other_urls = [
    ('trimlock', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-trimlock/'),
    ('kr9', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930/'),
    ('kr10', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr10-760/'),
    ('kr12', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr12-930/'),
    ('atap-lengkung', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-atap-lengkung/'),
    ('lengkung-flora', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-lengkung-flora/'),
    ('upvc', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-upvc/'),
    ('airclad', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-airclad/')
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

for pid, url in other_urls:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            
            # find Gambar Teknis
            idx = 0
            found = False
            while True:
                pos = html.lower().find('gambar teknis', idx)
                if pos == -1:
                    break
                a_start = html.rfind('<a ', 0, pos)
                a_end = html.find('>', a_start)
                tag = html[a_start:a_end+1]
                
                # Check for lightbox
                if 'settings%3D' in tag:
                    b64 = tag.split('settings%3D')[1].split('"')[0]
                    decoded = base64.b64decode(urllib.parse.unquote(b64)).decode('utf-8')
                    d = json.loads(decoded)
                    print(f"{pid:15} -> {d.get('url')}")
                    found = True
                elif 'href="' in tag:
                    href = tag.split('href="')[1].split('"')[0]
                    print(f"{pid:15} -> {href}")
                    found = True
                idx = pos + 13
            if not found:
                print(f"{pid:15} -> (No Gambar Teknis button found)")
    except Exception as e:
        print(f"{pid:15} -> ERROR: {e}")
