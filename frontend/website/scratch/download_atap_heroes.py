import urllib.request
import re
import os

# Atap pages to process with their local name mappings
atap_pages = [
    ('ecolip', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecolip/'),
    ('ecosnap', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-ecosnap/'),
    ('ecospan', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecospan-7501000/'),
    ('ecotrim', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecotrim-1060/'),
    ('econine', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-econine/'),
    ('gelombang-bulat', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-gelombang-bulat/'),
    ('kr3', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr3-760/'),
    ('kr5', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr5-750/'),
    ('trimlock', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-trimlock/'),
    ('kr9-kr10-kr12', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930/'),
    ('kr10', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr10-760/'),
    ('kr12', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr12-930/'),
    ('atap-lengkung', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-atap-lengkung/'),
    ('lengkung-flora', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-lengkung-flora/'),
    ('upvc', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-upvc/'),
    ('airclad', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-airclad/'),
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

# Output directory
out_dir = 'public/assets/roofing-walling/atap/hero'
os.makedirs(out_dir, exist_ok=True)

hero_mapping = {}

for name, url in atap_pages:
    try:
        print(f"\nProcessing: {name}")
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
        
        # Find the FIRST wp-content/uploads image URL (which is the hero/OG image)
        # It's always the first one that appears in HTML before CSS links
        # The Elementor page puts hero as first image in srcset or og:image
        
        # Try to get the first large Group image
        # Look for Group-XXXXX.jpg/png that is the "scaled" version (hero)
        group_imgs = re.findall(
            r'https://kencanaindonesia\.co\.id/wp-content/uploads/\d{4}/\d{2}/Group-[^"\'<>&\s]+?-scaled\.(jpg|png|jpeg)',
            html
        )
        
        if not group_imgs:
            # Try without -scaled
            group_imgs_ns = re.findall(
                r'(https://kencanaindonesia\.co\.id/wp-content/uploads/\d{4}/\d{2}/Group-[^"\'<>&\s]*?\.(?:jpg|png|jpeg))(?:["\'\s<>])',
                html
            )
            if group_imgs_ns:
                img_url = group_imgs_ns[0]
            else:
                # Fall back to OG image
                og_match = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html)
                if og_match:
                    img_url = og_match.group(1)
                else:
                    print(f"  -> No image found!")
                    continue
        else:
            # First scaled group image
            img_url = f"https://kencanaindonesia.co.id/wp-content/uploads/{group_imgs[0][0]}" if isinstance(group_imgs[0], tuple) else group_imgs[0]
            # Fix: group_imgs contains tuples when using groups
            all_group_matches = re.findall(
                r'(https://kencanaindonesia\.co\.id/wp-content/uploads/\d{4}/\d{2}/Group-[^"\'<>&\s]+?-scaled\.(?:jpg|png|jpeg))',
                html
            )
            if all_group_matches:
                img_url = all_group_matches[0]
            else:
                og_match = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html)
                img_url = og_match.group(1) if og_match else None
        
        if not img_url:
            print(f"  -> No image URL found!")
            continue
        
        print(f"  -> Hero URL: {img_url}")
        
        # Determine file extension
        ext = img_url.split('.')[-1].split('?')[0]
        if ext not in ['jpg', 'jpeg', 'png', 'webp']:
            ext = 'jpg'
        
        local_filename = f"hero-{name}.{ext}"
        local_path = os.path.join(out_dir, local_filename)
        
        # Download
        req2 = urllib.request.Request(img_url, headers=headers)
        with urllib.request.urlopen(req2, timeout=20) as resp2:
            with open(local_path, 'wb') as f:
                f.write(resp2.read())
        
        file_size = os.path.getsize(local_path)
        print(f"  -> Saved: {local_path} ({file_size:,} bytes)")
        hero_mapping[name] = {
            'remote_url': img_url,
            'local_path': f'/assets/roofing-walling/atap/hero/{local_filename}'
        }
    except Exception as e:
        print(f"  -> ERROR: {e}")

print("\n\n=== HERO MAPPING RESULT ===")
for name, info in hero_mapping.items():
    print(f"  {name}:")
    print(f"    remote: {info['remote_url']}")
    print(f"    local:  {info['local_path']}")
