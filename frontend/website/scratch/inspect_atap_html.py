import re

with open(r'c:\Kencana-Yoast\frontend\website\scratch\page_atap-lengkung.html', 'r', encoding='utf-8', errors='ignore') as f:
    content = f.read()

imgs = re.findall(r'<img[^>]+src=["\']([^"\']+)["\']', content, re.I)
for src in set(imgs):
    if any(k in src.lower() for k in ['lengkung', 'upload', 'wp-content', 'produk']):
        print('IMG:', src)

headings = re.findall(r'<h[1-6][^>]*>(.*?)</h[1-6]>', content, re.I | re.S)
for h in headings[:20]:
    clean = re.sub(r'<[^>]+>', '', h).strip()
    if clean:
        print('H:', clean)
