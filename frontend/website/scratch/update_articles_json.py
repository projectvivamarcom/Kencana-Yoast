import json
import os

with open('scratch/url_to_local_articles.json', 'r', encoding='utf-8') as f:
    url_to_local = json.load(f)

with open('server/data/wordpress_articles.json', 'r', encoding='utf-8') as f:
    articles = json.load(f)

local_dir = 'public/images/articles'
updated_count = 0

for a in articles:
    # Update image
    for field in ['image', 'og_image', 'twitter_image']:
        val = a.get(field)
        if val and 'kencanaindonesia.co.id' in val:
            if val in url_to_local:
                local_filename = url_to_local[val]
                full_path = os.path.join(local_dir, local_filename)
                if os.path.exists(full_path) and os.path.getsize(full_path) > 100:
                    a[field] = f"/images/articles/{local_filename}"
                    updated_count += 1
                else:
                    a[field] = "/assets/img/berita.jpg"
                    updated_count += 1
            else:
                a[field] = "/assets/img/berita.jpg"
                updated_count += 1

with open('server/data/wordpress_articles.json', 'w', encoding='utf-8') as f:
    json.dump(articles, f, indent=2, ensure_ascii=False)

print(f"Updated {updated_count} image references to local assets in wordpress_articles.json")
