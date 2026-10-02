import urllib.request
import re
from urllib.parse import urlparse

url = 'https://kencanaindonesia.co.id/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req, timeout=15).read().decode('utf-8')
links = re.findall(r'href=["\']([^"\']+)["\']', html)
page_links = set()
for l in links:
    if 'kencanaindonesia.co.id' in l and '/wp-content/' not in l and '/wp-includes/' not in l:
        clean = l.split('?')[0].split('#')[0]
        page_links.add(clean)

print("Actual page links on homepage:")
for p in sorted(page_links):
    print(p)
