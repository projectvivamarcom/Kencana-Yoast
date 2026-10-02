import re
import json

# Read saved HTML
with open('scratch/kr5_page.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Find Elementor data-settings that have background_image
data_settings_raw = re.findall(r'data-settings="([^"]+)"', html)
print(f"Total data-settings: {len(data_settings_raw)}")

for i, ds_raw in enumerate(data_settings_raw):
    # Unescape HTML entities
    ds_unescaped = ds_raw.replace('&quot;', '"').replace('&amp;', '&').replace('&#039;', "'")
    try:
        parsed = json.loads(ds_unescaped)
        # Check for background image
        ds_str = json.dumps(parsed)
        if 'background_image' in ds_str or 'wp-content/uploads' in ds_str:
            print(f"\n[DATA-SETTINGS {i}] Has background image:")
            print(json.dumps(parsed, indent=2)[:600])
    except Exception as e:
        if 'background' in ds_unescaped.lower() or 'wp-content' in ds_unescaped.lower():
            print(f"\n[DATA-SETTINGS {i}] (parse error: {e}) raw: {ds_unescaped[:300]}")

# Also search for the hero by looking at elementor-widget-container in first sections
# Look for all wp-content/uploads URLs anywhere in the HTML
all_uploads = re.findall(r'https://kencanaindonesia\.co\.id/wp-content/uploads/[^\s\'"<>&]+', html)
print(f"\n\n=== All wp-content/uploads URLs in page ===")
unique_uploads = list(dict.fromkeys(all_uploads))
for img in unique_uploads:
    print(f"  {img}")
