import urllib.request
import re

url = 'https://kencanaindonesia.co.id/produk-sub-dekoratif-pintu/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as r:
        html = r.read().decode('utf-8')
        title = re.search(r'<title>(.*?)</title>', html, re.I)
        print('Title:', title.group(1) if title else 'No title')
        headings = re.findall(r'<h[1-3][^>]*>(.*?)</h[1-3]>', html, re.I)
        # clean headings
        clean_h = [re.sub(r'<[^>]+>', '', h).strip() for h in headings]
        print('Headings:', clean_h[:10])
except Exception as e:
    print('Error:', e)
