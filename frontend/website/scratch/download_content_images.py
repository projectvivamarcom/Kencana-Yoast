import os
import re
import json
import hashlib
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

DEST_DIR = os.path.abspath("public/images/articles/content")
os.makedirs(DEST_DIR, exist_ok=True)

with open("server/data/wordpress_articles.json", "r", encoding="utf-8") as f:
    articles = json.load(f)

# Extract all unique URLs
url_set = set()
for a in articles:
    c = a.get("content", "")
    for match in re.findall(r'https://kencanaindonesia\.co\.id/wp-content/uploads/[^\s"\'<>()]+', c):
        clean = match.rstrip(".,;)").split("?")[0]
        url_set.add(clean)

url_list = sorted(list(url_set))
print(f"Total unique URLs to process: {len(url_list)}")

mapping = {}

def get_filename_for_url(url):
    basename = url.split("/")[-1]
    # sanitize basename
    safe_base = re.sub(r'[^a-zA-Z0-9_\-\.]', '_', basename)
    if len(safe_base) > 80:
        ext = safe_base.split(".")[-1] if "." in safe_base else "jpg"
        safe_base = safe_base[:70] + "." + ext
    h = hashlib.md5(url.encode("utf-8")).hexdigest()[:8]
    return f"{h}_{safe_base}"

def download_one(url):
    fname = get_filename_for_url(url)
    out_path = os.path.join(DEST_DIR, fname)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 0:
        return (url, fname, True)
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            if resp.status == 200:
                with open(out_path, "wb") as f_out:
                    f_out.write(resp.read())
                return (url, fname, True)
            else:
                return (url, None, False)
    except Exception as e:
        return (url, None, False)

success_count = 0
fail_count = 0

print("Starting multithreaded download (25 threads)...")
with ThreadPoolExecutor(max_workers=25) as executor:
    futures = {executor.submit(download_one, u): u for u in url_list}
    for i, fut in enumerate(as_completed(futures)):
        url, fname, ok = fut.result()
        if ok and fname:
            mapping[url] = f"/images/articles/content/{fname}"
            success_count += 1
        else:
            # Fallback to general local image
            mapping[url] = "/assets/img/berita.jpg"
            fail_count += 1
        
        if (i + 1) % 100 == 0 or (i + 1) == len(url_list):
            print(f"Progress: {i + 1}/{len(url_list)} - Success: {success_count}, Failed: {fail_count}")

print(f"Downloads complete. Success: {success_count}, Failed: {fail_count}")

# Save mapping
with open("scratch/content_image_mapping.json", "w", encoding="utf-8") as f:
    json.dump(mapping, f, ensure_ascii=False, indent=2)

# Now replace inside articles
replace_count = 0
for a in articles:
    c = a.get("content", "")
    for u, local_path in mapping.items():
        if u in c:
            c = c.replace(u, local_path)
            replace_count += 1
    a["content"] = c

with open("server/data/wordpress_articles.json", "w", encoding="utf-8") as f:
    json.dump(articles, f, ensure_ascii=False, indent=2)

print(f"Updated wordpress_articles.json with {replace_count} URL replacements.")
