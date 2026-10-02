import json
import re
from collections import Counter

with open('server/data/wordpress_articles.json', 'r', encoding='utf-8') as f:
    articles = json.load(f)

urls = set()
for a in articles:
    c = a.get('content', '')
    for m in re.findall(r'https://kencanaindonesia\.co\.id/wp-content/uploads/[^\s"\'<>]+', c):
        # clean any trailing punctuation or attributes
        clean_url = m.rstrip('.,;)').split('?')[0]
        urls.add(clean_url)

print(f"Total unique content image URLs: {len(urls)}")
# print sample 10
for u in list(urls)[:10]:
    print(u)
