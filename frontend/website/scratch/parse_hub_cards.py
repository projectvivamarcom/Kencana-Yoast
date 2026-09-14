import re
import json

with open('scratch/hub_expanding_cards_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# find each <div id="uc_expanding_content_cards_elementor_99632fa_item
items_html = re.findall(r'<div id="uc_expanding_content_cards_elementor_99632fa_item\d+"(.*?)<!-- end of item -->', html, re.DOTALL)
if not items_html:
    # try splitting by item
    items_html = html.split('<div id="uc_expanding_content_cards_elementor_99632fa_item')[1:]

cards = []
for idx, chunk in enumerate(items_html):
    # data-back
    img_match = re.search(r'data-back="([^"]+)"', chunk)
    img_url = img_match.group(1) if img_match else ''
    
    # title
    title_match = re.search(r'<div class="ue_main">(.*?)</div>', chunk, re.DOTALL)
    title = re.sub(r'<[^>]+>', ' ', title_match.group(1)).strip() if title_match else ''
    
    # sub / desc
    desc_match = re.search(r'<div class="ue_sub">(.*?)</div>', chunk, re.DOTALL)
    desc = re.sub(r'<[^>]+>', ' ', desc_match.group(1)).strip() if desc_match else ''
    
    # link
    link_match = re.search(r'<a class="ue_button"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', chunk, re.DOTALL)
    link = link_match.group(1) if link_match else ''
    btn_text = re.sub(r'<[^>]+>', ' ', link_match.group(2)).strip() if link_match else ''

    cards.append({
        'index': idx + 1,
        'title': title,
        'desc': desc,
        'image': img_url,
        'link': link,
        'button': btn_text
    })

print(json.dumps(cards, indent=2))
with open('scratch/hub_cards_parsed.json', 'w', encoding='utf-8') as f:
    json.dump(cards, f, indent=2)

