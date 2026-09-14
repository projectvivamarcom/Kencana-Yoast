with open('scratch/hub.html', 'r', encoding='utf-8', errors='ignore') as f:
    c = f.read()

idx = c.find('id="uc_expanding_content_cards_elementor_99632fa"')
idx_end = c.find('</section>', idx)
section_html = c[idx:idx_end]

with open('scratch/hub_expanding_cards_raw.html', 'w', encoding='utf-8') as f:
    f.write(section_html)

print("Saved hub_expanding_cards_raw.html, length:", len(section_html))

