import urllib.request
import re
import os

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

out_dir = 'public/assets/roofing-walling/atap/hero'
os.makedirs(out_dir, exist_ok=True)

# Real hero URLs from Elementor CSS
hero_map = {
    'kr3': 'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/kr3-760.webp',
    'kr5': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096788-1.png',
    'ecolip': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096895-1.png',
    'econine': 'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/atap-econine.webp',
    'ecosnap': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096620-1-scaled.png',
    'ecospan': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096793-1-1.png',
    'ecotrim': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096792_page-0001-min-scaled.jpg',
    'gelombang-bulat': 'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/gelombang-bulat.webp',
    'trimlock': 'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/trimlock.webp',
    'kr9-kr10-kr12': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096790-2-Medium.png',
    'kr10': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096790-3-Medium.png',
    'kr12': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096790-1-Medium.png',
    'atap-lengkung': 'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/atap-lengkung.webp',
    'lengkung-flora': 'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/lengkung-flora-2.webp',
    'upvc': 'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096902-1-Medium.png',
    'airclad': 'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/AIRCLADE.webp',
}

for name, img_url in hero_map.items():
    try:
        # Determine extension from URL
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
