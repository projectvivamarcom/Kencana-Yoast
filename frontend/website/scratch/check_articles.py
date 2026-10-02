import json
import re

with open('server/data/wordpress_articles.json', 'r', encoding='utf-8') as f:
    articles = json.load(f)

og_count = sum(1 for a in articles if 'og_image' in a and 'kencanaindonesia.co.id' in str(a.get('og_image', '')))
content_imgs = []
for a in articles:
    c = a.get('content', '')
    imgs = re.findall(r'https://kencanaindonesia\.co\.id/wp-content/uploads/[^\s"\'<>]+', c)
    content_imgs.extend(imgs)

unique_content_imgs = list(set(content_imgs))
print(f'Total articles: {len(articles)}')
print(f'Articles with kencanaindonesia og_image: {og_count}')
print(f'Total inline images in content: {len(content_imgs)}')
print(f'Unique inline images in content: {len(unique_content_imgs)}')
