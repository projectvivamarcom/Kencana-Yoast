import json
import re
import os

with open('server/data/wordpress_articles.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

img_urls = set()
for a in data:
    for field in ['image', 'og_image', 'twitter_image']:
        val = a.get(field)
        if val and 'kencanaindonesia.co.id' in val:
            img_urls.add(val)
    content = a.get('content', '')
    found = re.findall(r'https://kencanaindonesia\.co\.id/wp-content/uploads/[^\s"\'\)]+', content)
    for u in found:
        # strip any trailing punctuation
        u_clean = u.rstrip('.,;>')
        img_urls.add(u_clean)

print('Total unique hotlinked images in wordpress_articles.json:', len(img_urls))
with open('scratch/article_hotlinks.json', 'w', encoding='utf-8') as f:
    json.dump(sorted(list(img_urls)), f, indent=2)
