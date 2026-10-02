import urllib.request
import re
import os

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

# Aksesoris detail pages on live site
aksesoris_pages = [
    ('nok-bulat', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokbulat/'),
    ('nok-cropping', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokcropping/'),
    ('nok-atap-lengkung', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-atap-lengkung/'),
    ('nok-standart', 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-atap-standart/'),
    ('nok-genteng', 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-genteng/'),
    ('nok-spc', 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-spc/'),
    ('turbin-ventilator', 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-turbin-ventilator/'),
]

all_hero_urls = {}

for name, url in aksesoris_pages:
    try:
        print(f"\nProcessing: {name}")
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            html = resp.read().decode('utf-8', errors='ignore')

        css_ids = re.findall(r'elementor/css/post-(\d+)\.css', html)

        hero_bg_url = None
        for css_id in css_ids:
            css_url = f'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-{css_id}.css'
            try:
                css_req = urllib.request.Request(css_url, headers=headers)
                with urllib.request.urlopen(css_req, timeout=10) as css_resp:
                    css_content = css_resp.read().decode('utf-8', errors='ignore')
                bg_imgs = re.findall(
                    r'background-image\s*:\s*url\(["\']?(https://kencanaindonesia\.co\.id/wp-content/uploads/[^"\')\s]+)["\']?\)',
                    css_content
                )
                if bg_imgs:
                    hero_bg_url = bg_imgs[0]
                    print(f"  -> Found in CSS post-{css_id}: {hero_bg_url}")
                    break
            except:
                pass

        if not hero_bg_url:
            og = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html)
            if og:
                hero_bg_url = og.group(1)
                print(f"  -> Fallback OG: {hero_bg_url}")
            else:
                print(f"  -> NO hero found!")

        if hero_bg_url:
            all_hero_urls[name] = hero_bg_url

    except Exception as e:
        print(f"  -> ERROR: {e}")

print("\n\n=== FINAL AKSESORIS HERO URLS ===")
for name, url in all_hero_urls.items():
    print(f"  {name}: {url}")

# Download all
out_dir = 'public/assets/roofing-walling/aksesoris/hero'
os.makedirs(out_dir, exist_ok=True)

print("\n=== DOWNLOADING ===")
for name, img_url in all_hero_urls.items():
    try:
        url_clean = img_url.split('?')[0]
        ext = url_clean.split('.')[-1]
        if ext not in ['jpg', 'jpeg', 'png', 'webp']:
            ext = 'jpg'
        local_filename = f"hero-{name}.{ext}"
        local_path = os.path.join(out_dir, local_filename)
        req = urllib.request.Request(img_url, headers=headers)
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = resp.read()
        with open(local_path, 'wb') as f:
            f.write(data)
        size = os.path.getsize(local_path)
        print(f"[OK] {name}: {local_filename} ({size:,} bytes)")
    except Exception as e:
        print(f"[FAIL] {name}: {e}")

print("\nDone!")
