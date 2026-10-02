import json

with open('scratch/url_to_local_articles.json', 'r', encoding='utf-8') as f:
    mapping = json.load(f)

with open('server/data/wordpress_articles.json', 'r', encoding='utf-8') as f:
    articles = json.load(f)

updated_og = 0
for a in articles:
    if isinstance(a.get('seo'), dict) and 'og_image' in a['seo']:
        old_url = a['seo']['og_image']
        if old_url in mapping:
            a['seo']['og_image'] = '/images/articles/' + mapping[old_url]
            updated_og += 1
        elif 'kencanaindonesia.co.id' in str(old_url):
            a['seo']['og_image'] = '/assets/img/berita.jpg'
            updated_og += 1

print(f"Updated {updated_og} og_images")

with open('server/data/wordpress_articles.json', 'w', encoding='utf-8') as f:
    json.dump(articles, f, ensure_ascii=False, indent=2)

print("Saved updated wordpress_articles.json")
