import urllib.request
import re

# Fetch hero section background images - Elementor stores them in <style> blocks or data-settings
url = 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr5-750/'
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}

req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=15) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Save to file for inspection
with open('scratch/kr5_page.html', 'w', encoding='utf-8') as f:
    f.write(html)

# Look for wp-content/uploads images in style blocks
all_img_in_style = re.findall(r'url\(["\']?(https://kencanaindonesia\.co\.id/wp-content/uploads/[^"\')\s]+)["\']?\)', html)

print(f"Total images in style/inline CSS: {len(all_img_in_style)}")
print("\nFirst 20:")
for i, img in enumerate(all_img_in_style[:20]):
    print(f"  {i+1}. {img}")

# Also find Elementor data-settings JSON
data_settings = re.findall(r'data-settings="(\{[^"]+\})"', html)
print(f"\nElementor data-settings found: {len(data_settings)}")
for ds in data_settings[:5]:
    import json
    try:
        parsed = json.loads(ds.replace('&quot;', '"').replace('&amp;', '&'))
        if 'background_image' in str(parsed):
            print(f"  Has background_image: {str(parsed)[:300]}")
    except:
        pass
