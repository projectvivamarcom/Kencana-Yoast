import urllib.request
import re

url = 'https://kencanaindonesia.co.id/proyek/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req, timeout=15).read().decode('utf-8')

# Search for any image URLs inside CSS or data attributes or inline styles
all_urls = re.findall(r'https://kencanaindonesia\.co\.id/wp-content/uploads/[^"\'\s)]+', html)
for u in sorted(set(all_urls)):
    print(u)
