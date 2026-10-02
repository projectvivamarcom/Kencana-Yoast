import urllib.request
import re

url = 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr3-760/'
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=15) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Look for all image URLs (not just wp-content/uploads) 
# Looking for e-magazine or project photo references
all_img_tags = re.findall(r'<img[^>]+src=["\']([^"\']+)["\']', html)
print(f"Total img tags: {len(all_img_tags)}")
print("First 20 img tags:")
for i, src in enumerate(all_img_tags[:20]):
    print(f"  {i+1}. {src}")

# Look for elementor CSS file that has the background
css_urls = re.findall(r'elementor/css/post-(\d+)\.css', html)
print(f"\nElementor CSS post IDs: {css_urls[:5]}")

# Look for inline style with background-image
bg_imgs = re.findall(r'style="[^"]*background-image\s*:\s*url\([^)]+\)[^"]*"', html)
print(f"\nInline style background-images: {len(bg_imgs)}")
for bg in bg_imgs[:5]:
    print(f"  {bg[:200]}")

# Check JSON-LD for image
json_ld = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.DOTALL)
print(f"\nJSON-LD blocks: {len(json_ld)}")
for jld in json_ld:
    if 'image' in jld.lower():
        print(jld[:400])
