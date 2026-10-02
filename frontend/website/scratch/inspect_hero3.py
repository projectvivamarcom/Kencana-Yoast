import re
import json

# Read saved HTML
with open('scratch/kr5_page.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Find all wp-content/uploads URLs - get ALL of them including early ones
all_uploads = re.findall(r'https://kencanaindonesia\.co\.id/wp-content/uploads/[^\s\'"<>&]+', html)
unique_uploads = list(dict.fromkeys(all_uploads))

print("=== ALL wp-content/uploads URLs (first 20) ===")
for img in unique_uploads[:20]:
    print(f"  {img}")

# Try to find Section IDs and their backgrounds
# Look for elementor-section that has background
section_blocks = re.findall(r'(<section[^>]+elementor[^>]+>)', html)
print(f"\n=== Section tags ({len(section_blocks)}) ===")
for sb in section_blocks[:5]:
    print(f"  {sb[:200]}")

# Find the first occurrence of any large Group image (these seem to be the hero)
group_imgs = re.findall(r'(https://kencanaindonesia\.co\.id/wp-content/uploads/[^"\'<>&\s]*Group[^"\'<>&\s]*(?<!\.webp))', html)
unique_group = list(dict.fromkeys(group_imgs))
print(f"\n=== Group images (not webp) ===")
for img in unique_group:
    print(f"  {img}")

# Also look for the first big full-size image (not thumbnail sized)
print("\n=== Full-size uploads (no -NxN suffix before .jpg/.png) ===")
full_size_imgs = [u for u in unique_uploads if not re.search(r'-\d+x\d+\.(png|jpg|jpeg|webp)', u) and not u.endswith('.webp') and not u.endswith('.css')]
for img in full_size_imgs[:15]:
    print(f"  {img}")
