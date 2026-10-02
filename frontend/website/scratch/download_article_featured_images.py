import json
import os
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.parse import urlparse

with open('scratch/article_featured_hotlinks.json', 'r', encoding='utf-8') as f:
    urls = json.load(f)

out_dir = 'public/images/articles'
os.makedirs(out_dir, exist_ok=True)

# Map URL to local filename
url_to_local = {}
used_filenames = {}

for u in urls:
    parsed = urlparse(u)
    base_name = os.path.basename(parsed.path)
    if not base_name:
        continue
    # If duplicate filename from different path, prefix with folder
    if base_name in used_filenames and used_filenames[base_name] != u:
        folder = os.path.basename(os.path.dirname(parsed.path))
        safe_name = f"{folder}_{base_name}"
    else:
        safe_name = base_name
    used_filenames[safe_name] = u
    url_to_local[u] = safe_name

print(f"Total URLs to download: {len(url_to_local)}")

def download_img(url, filename):
    dest = os.path.join(out_dir, filename)
    if os.path.exists(dest) and os.path.getsize(dest) > 100:
        return url, filename, True, "exists"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        data = urllib.request.urlopen(req, timeout=12).read()
        with open(dest, 'wb') as f:
            f.write(data)
        return url, filename, True, len(data)
    except Exception as e:
        return url, filename, False, str(e)

success = 0
failed = 0
failed_urls = []

with ThreadPoolExecutor(max_workers=10) as executor:
    futures = {executor.submit(download_img, u, fn): (u, fn) for u, fn in url_to_local.items()}
    for future in as_completed(futures):
        u, fn = futures[future]
        url, filename, ok, res = future.result()
        if ok:
            success += 1
        else:
            failed += 1
            failed_urls.append((url, res))

print(f"Downloaded: {success}, Failed: {failed}")
if failed_urls:
    print("Failed samples:", failed_urls[:5])

# Save the map
with open('scratch/url_to_local_articles.json', 'w', encoding='utf-8') as f:
    json.dump(url_to_local, f, indent=2)
