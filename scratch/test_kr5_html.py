import urllib.request
import re

resp = urllib.request.urlopen('http://localhost:3000/detail-produk-roofing-wailing-atap-kr5-750')
html = resp.read().decode('utf-8')
m = re.search(r'(<section class="w-full overflow-hidden bg-white">.*?</section>)', html, re.DOTALL)
if m:
    sec = m.group(1)
    print('Length:', len(sec))
    for h in re.findall(r'<h[1-6].*?</h[1-6]>', sec):
        print('Header:', h)
    for img in re.findall(r'<img.*?>', sec):
        print('Image:', img[:150])
