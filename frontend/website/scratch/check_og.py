import json

with open('server/data/wordpress_articles.json', 'r', encoding='utf-8') as f:
    raw = f.read()

import re
matches = re.findall(r'"og_image":\s*"([^"]+)"', raw)
kencana_og = [m for m in matches if 'kencanaindonesia.co.id' in m]
print(f'Total og_image matches: {len(matches)}')
print(f'Kencana og_image matches: {len(kencana_og)}')
if kencana_og:
    print('Sample kencana og_image:', kencana_og[:5])
