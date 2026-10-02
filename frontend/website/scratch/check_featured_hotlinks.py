import json

with open('server/data/wordpress_articles.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

featured_imgs = set()
for a in data:
    for field in ['image', 'og_image']:
        val = a.get(field)
        if val and 'kencanaindonesia.co.id' in val:
            featured_imgs.add(val)

print('Unique featured images in articles:', len(featured_imgs))
with open('scratch/article_featured_hotlinks.json', 'w', encoding='utf-8') as f:
    json.dump(sorted(list(featured_imgs)), f, indent=2)
