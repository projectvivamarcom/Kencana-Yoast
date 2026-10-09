import re

with open('ref_page.html', 'r', encoding='utf-8', errors='ignore') as f:
    html = f.read()

css_links = re.findall(r'href=[\'"]([^\'"]+\.css[^\'"]*)[\'"]', html)
for c in css_links:
    if 'post-90104' in c:
        print('Post CSS:', c)

found = set()
for m in re.finditer(r'https?://[^\s"\'<>]+\.(?:png|jpg|jpeg|webp)', html, re.IGNORECASE):
    url = m.group(0)
    if 'wp-content/uploads' in url and not any(x in url.lower() for x in ['logo', 'icon', 'plugins', 'the7', 'cropped']):
        found.add(url)

for f in sorted(found):
    print('Upload Image:', f)
