import urllib.request
import re

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

# Atap pages with their post CSS IDs (need to find these)
atap_pages = [
    ('kr3', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr3-760/'),
    ('kr5', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr5-750/'),
    ('ecolip', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecolip/'),
    ('econine', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-econine/'),
    ('ecosnap', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-ecosnap/'),
    ('ecospan', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecospan-7501000/'),
    ('ecotrim', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecotrim-1060/'),
    ('gelombang-bulat', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-gelombang-bulat/'),
    ('trimlock', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-trimlock/'),
    ('kr9-kr10-kr12', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930/'),
    ('kr10', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr10-760/'),
    ('kr12', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr12-930/'),
    ('atap-lengkung', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-atap-lengkung/'),
    ('lengkung-flora', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-lengkung-flora/'),
    ('upvc', 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-upvc/'),
    ('airclad', 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-airclad/'),
]

all_hero_urls = {}

for name, url in atap_pages:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
        
        # Get the page-specific CSS post ID (usually second or third elementor/css/post-NNN.css that is unique to this page)
        css_ids = re.findall(r'elementor/css/post-(\d+)\.css', html)
        
        hero_bg_url = None
        
        # Fetch each page-specific CSS and look for background-image
        for css_id in css_ids:
            css_url = f'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-{css_id}.css'
            try:
                css_req = urllib.request.Request(css_url, headers=headers)
                with urllib.request.urlopen(css_req, timeout=10) as css_resp:
                    css_content = css_resp.read().decode('utf-8', errors='ignore')
                
                # Look for background-image with wp-content/uploads
                bg_imgs_in_css = re.findall(
                    r'background-image\s*:\s*url\(["\']?(https://kencanaindonesia\.co\.id/wp-content/uploads/[^"\')\s]+)["\']?\)',
                    css_content
                )
                
                if bg_imgs_in_css:
                    # First background image in CSS is likely the hero
                    hero_bg_url = bg_imgs_in_css[0]
                    print(f"[{name}] Found in CSS post-{css_id}: {hero_bg_url}")
                    break  # Stop after finding first CSS with bg image
            except:
                pass
        
        if hero_bg_url:
            all_hero_urls[name] = hero_bg_url
        else:
            print(f"[{name}] NO hero bg found in CSS files. CSS IDs: {css_ids}")
            
    except Exception as e:
        print(f"[{name}] ERROR: {e}")

print("\n\n=== FINAL HERO URLS ===")
for name, url in all_hero_urls.items():
    print(f"  {name}: {url}")
