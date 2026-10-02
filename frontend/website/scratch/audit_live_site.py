import urllib.request
import re
import json

def fetch_page_images(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    try:
        html = urllib.request.urlopen(req, timeout=15).read().decode('utf-8', errors='ignore')
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return []
    
    # Extract img tags and their attributes
    results = []
    for match in re.finditer(r'<img([^>]+)>', html, re.IGNORECASE):
        tag_attrs = match.group(1)
        src_match = re.search(r'(?:src|data-src|data-lazy-src)=["\']([^"\']+)["\']', tag_attrs, re.IGNORECASE)
        alt_match = re.search(r'alt=["\']([^"\']*)["\']', tag_attrs, re.IGNORECASE)
        if src_match:
            src = src_match.group(1)
            alt = alt_match.group(1) if alt_match else ''
            results.append({'src': src, 'alt': alt})
    return results

if __name__ == '__main__':
    homepage_imgs = fetch_page_images('https://kencanaindonesia.co.id/')
    print(f"Found {len(homepage_imgs)} images on live homepage:")
    for i, item in enumerate(homepage_imgs):
        print(f"{i+1}. [{item['alt']}] -> {item['src']}")
    
    with open('frontend/website/scratch/live_homepage_images.json', 'w', encoding='utf-8') as f:
        json.dump(homepage_imgs, f, indent=2)
    print("Saved to frontend/website/scratch/live_homepage_images.json")
