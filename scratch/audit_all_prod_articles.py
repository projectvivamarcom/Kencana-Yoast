import urllib.request
import json
from concurrent.futures import ThreadPoolExecutor, as_completed

headers = {'User-Agent': 'Mozilla/5.0'}
req = urllib.request.Request('https://kencanaindonesia.co.id/api/v1/public/articles', headers=headers)
data = json.loads(urllib.request.urlopen(req).read())
articles = data.get('data', [])

print(f"Total articles to audit: {len(articles)}")

def check_article(a):
    slug = a['slug']
    url = f"https://kencanaindonesia.co.id/api/v1/public/articles/{slug}"
    try:
        r = urllib.request.Request(url, headers=headers)
        res = json.loads(urllib.request.urlopen(r, timeout=10).read())
        detail = res.get('data', {})
        canon = detail.get('canonical_url', '')
        if canon:
            canon_slug = canon.strip('/').split('/')[-1]
            if canon_slug != slug:
                return ('mismatch', {
                    'id': a['id'],
                    'title': a['title'],
                    'slug': slug,
                    'canonical_url': canon,
                    'canon_slug': canon_slug
                })
        return ('ok', a['id'])
    except urllib.error.HTTPError as e:
        return ('error', {'id': a['id'], 'slug': slug, 'error': e.code})
    except Exception as e:
        return ('error', {'id': a['id'], 'slug': slug, 'error': str(e)})

errors = []
mismatches = []
success_count = 0

with ThreadPoolExecutor(max_workers=15) as executor:
    futures = [executor.submit(check_article, a) for a in articles]
    for f in as_completed(futures):
        status, res = f.result()
        if status == 'ok':
            success_count += 1
        elif status == 'mismatch':
            mismatches.append(res)
        elif status == 'error':
            errors.append(res)

print(f"\nAudit complete!")
print(f"Successfully loaded: {success_count + len(mismatches)} / {len(articles)}")
print(f"Broken / 404 / 500 errors: {len(errors)}")
for e in errors:
    print(f"  ❌ ID {e['id']} ({e['slug']}): {e['error']}")

print(f"\nMismatched canonical URLs: {len(mismatches)}")
for m in sorted(mismatches, key=lambda x: x['id']):
    print(f"  ⚠️ ID {m['id']} '{m['title'][:35]}': slug='{m['slug']}' != canonical='{m['canonical_url']}'")
