import urllib.request
import re

try:
    with urllib.request.urlopen('http://localhost:3000', timeout=5) as res:
        html = res.read().decode('utf-8', errors='ignore')
        print('HTTP status:', res.status)
        if 'bajaberat-clean' in html:
            print('Found bajaberat-clean in HTML!')
        if 'prod-kanalum-clean' in html:
            print('Found OLD prod-kanalum-clean in HTML!')
        
        imgs = re.findall(r'/assets/[^\s\"\'<>]+\.png', html)
        print('Matching assets in HTML:')
        for img in set(imgs):
            if any(k in img for k in ['baja', 'kanalum', 'clean', 'home']):
                print(' ', img)
except Exception as e:
    print('Error:', e)
