import urllib.request
import re
import os

# Fetch hero background image URLs from Elementor CSS
atap_urls = [
    ('detail-produk-roofingwailing-atap-ecolip', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecolip/'),
    ('detail-produk-roofing-wailing-atap-ecosnap', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-ecosnap/'),
    ('detail-produk-roofingwailing-atap-ecospan-7501000', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecospan-7501000/'),
    ('detail-produk-roofingwailing-atap-ecotrim-1060', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecotrim-1060/'),
    ('detail-produk-roofingwailing-atap-econine', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-econine/'),
    ('detail-produk-roofingwailing-atap-gelombang-bulat', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-gelombang-bulat/'),
    ('detail-produk-roofingwailing-atap-kr3-760', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr3-760/'),
    ('detail-produk-roofingwailing-atap-kr5-750', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr5-750/'),
    ('detail-produk-roofing-wailing-atap-trimlock', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-trimlock/'),
    ('detail-produk-roofing-wailing-atap-kr9', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930/'),
    ('detail-produk-roofing-wailing-atap-kr10-760', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr10-760/'),
    ('detail-produk-roofing-wailing-atap-kr12-930', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr12-930/'),
    ('detail-produk-roofing-wailing-atap-atap-lengkung', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-atap-lengkung/'),
    ('detail-produk-roofing-wailing-atap-lengkung-flora', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-lengkung-flora/'),
    ('detail-produk-roofingwailing-atap-upvc', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-upvc/'),
    ('detail-produk-roofing-wailing-atap-airclad', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-airclad/'),
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

hero_map = {}

for slug, url in atap_urls:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
        
        # Look for hero section - Elementor uses background-image in CSS or inline style
        # Pattern 1: Elementor section bg image in inline CSS
        hero_imgs = re.findall(r'background-image:\s*url\(["\']?(https://kencanaindonesia\.co\.id/wp-content/uploads/[^"\')\s]+)["\']?\)', html)
        
        # Pattern 2: og:image as fallback
        og_image = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html)
        
        if hero_imgs:
            # Pick the first hero image (usually the first bg-image in page)
            hero_map[slug] = hero_imgs[0]
            print(f"[HERO CSS] {slug}: {hero_imgs[0]}")
        elif og_image:
            hero_map[slug] = og_image.group(1)
            print(f"[OG IMAGE] {slug}: {og_image.group(1)}")
        else:
            print(f"[NO IMG] {slug}")
    except Exception as e:
        print(f"[ERROR] {slug}: {e}")

print("\n\n=== HERO MAPPING ===")
for slug, img_url in hero_map.items():
    print(f"  {slug}: {img_url}")
