import urllib.request
import re
import json

url = 'https://kencanaindonesia.co.id/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
try:
    html = urllib.request.urlopen(req, timeout=15).read().decode('utf-8')
    print('Fetched HTML length:', len(html))

    # Find all images with their attributes
    img_tags = re.findall(r'<img\s+[^>]*>', html, re.IGNORECASE)
    print(f'Total img tags found: {len(img_tags)}')

    results = []
    for tag in img_tags:
        src = re.search(r'src=["\']([^"\']+)["\']', tag)
        src_val = src.group(1) if src else None
        data_src = re.search(r'data-src=["\']([^"\']+)["\']', tag)
        data_src_val = data_src.group(1) if data_src else None
        alt = re.search(r'alt=["\']([^"\']*)["\']', tag)
        alt_val = alt.group(1) if alt else ''

        actual_url = data_src_val or src_val
        if actual_url and not actual_url.startswith('data:'):
            results.append({
                'url': actual_url,
                'alt': alt_val
            })

    unique = {r['url']: r for r in results}.values()
    print(f'Unique non-data images: {len(unique)}')
    for u in unique:
        print(u['url'])

    with open('scratch/live_site_images_clean.json', 'w', encoding='utf-8') as f:
        json.dump(list(unique), f, indent=2)

except Exception as e:
    print('Error:', e)
