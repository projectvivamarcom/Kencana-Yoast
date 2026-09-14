import re
import json

with open('scratch/hub.html', 'r', encoding='utf-8', errors='ignore') as f:
    html = f.read()

# find ue_option blocks or expanding cards
options = re.findall(r'<div[^>]*class="[^"]*ue_option[^"]*"[^>]*>(.*?)</div>\s*</div>\s*</div>', html, re.DOTALL)
print(f"Total ue_options found: {len(options)}")

# Let's search for all elements with background-image, title, sub, button
bg_matches = re.findall(r'<div[^>]*class="[^"]*ue_option[^"]*"[^>]*style="([^"]*)"', html)
for i, bg in enumerate(bg_matches):
    print(f"Option {i} style: {bg}")

items = re.findall(r'<div class="ue_option\s*([^"]*)".*?<div class="ue_title"><span>(.*?)</span>.*?<div class="ue_desc">(.*?)</div>', html, re.DOTALL)
print("Items regex 1:", len(items))

# Let's search more broadly for titles and descriptions in expanding cards
titles = re.findall(r'class="ue_title"><span>(.*?)</span>', html)
subs = re.findall(r'class="ue_desc">(.*?)</div>', html)
links = re.findall(r'class="ue_button"[^>]*href="([^"]*)"', html)
btn_texts = re.findall(r'class="ue_button"[^>]*>(.*?)</a>', html)

print(f"Titles ({len(titles)}):", titles)
print(f"Subs ({len(subs)}):", subs)
print(f"Links ({len(links)}):", links)
print(f"Button texts ({len(btn_texts)}):", btn_texts)

