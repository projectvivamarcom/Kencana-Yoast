import urllib.request
import re

url = 'https://kencanaindonesia.co.id/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
html = urllib.request.urlopen(req, timeout=15).read().decode('utf-8')

# Let's inspect sections from top to bottom
# Find all h2, h3, h4 headings and their surrounding images
pattern = re.compile(r'(<h[1-4][^>]*>.*?</h[1-4]>)', re.IGNORECASE | re.DOTALL)
splits = pattern.split(html)

print("Number of heading splits:", len(splits))
for i in range(1, len(splits), 2):
    heading = re.sub(r'<[^>]+>', '', splits[i]).strip()
    content_after = splits[i+1] if i+1 < len(splits) else ""
    # find images in next 3000 chars of content_after
    chunk = content_after[:4000]
    imgs = re.findall(r'<img\s+[^>]*>', chunk, re.IGNORECASE)
    valid_imgs = []
    for tag in imgs:
        src = re.search(r'data-src=["\']([^"\']+)["\']', tag) or re.search(r'src=["\']([^"\']+)["\']', tag)
        if src and not src.group(1).startswith('data:'):
            valid_imgs.append(src.group(1))
    print(f"Heading: '{heading}' -> Images: {valid_imgs}")
