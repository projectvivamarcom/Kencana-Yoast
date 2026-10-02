import urllib.request
import re

# All atap detail pages on live site
atap_urls = [
    'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecolip/',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-ecosnap/',
    'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecospan-7501000/',
    'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecotrim-1060/',
    'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-econine/',
    'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-gelombang-bulat/',
    'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr3-760/',
    'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr5-750/',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-trimlock/',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930/',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr10-760/',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr12-930/',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-atap-lengkung/',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-lengkung-flora/',
    'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-upvc/',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-airclad/',
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

for url in atap_urls:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
        
        # Find hero/banner background images - looking for CSS background-image or img in hero
        # Look for elementor bg images, OG image, or first large image
        og_image = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html)
        if og_image:
            img_url = og_image.group(1)
            page_slug = url.rstrip('/').split('/')[-1]
            print(f"SLUG: {page_slug}")
            print(f"  OG: {img_url}")
        else:
            page_slug = url.rstrip('/').split('/')[-1]
            print(f"SLUG: {page_slug} -> NO og_image found")
    except Exception as e:
        page_slug = url.rstrip('/').split('/')[-1]
        print(f"SLUG: {page_slug} -> ERROR: {e}")
