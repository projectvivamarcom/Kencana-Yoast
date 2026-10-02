import json

with open('server/data/wordpress_articles.json', 'r', encoding='utf-8') as f:
    articles = json.load(f)

for i, a in enumerate(articles[:3]):
    print(f"Article {i}:")
    print("  featured_image:", a.get('featured_image'))
    print("  seo keys:", a.get('seo', {}).keys() if isinstance(a.get('seo'), dict) else 'no seo')
    if isinstance(a.get('seo'), dict):
        print("  seo.og_image:", a['seo'].get('og_image'))
