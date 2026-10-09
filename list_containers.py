import re

with open('ref_page.html', 'r', encoding='utf-8', errors='ignore') as f:
    html = f.read()

# Let's find all top-level containers in the elementor page
containers = re.findall(r'<div class="elementor-element (elementor-element-[0-9a-f]+)[^"]* e-parent"[^>]*>', html)
print("Top-level containers in elementor page:")
for c in containers:
    # find where it is
    idx = html.find(c)
    # grab up to next container or 500 chars
    text = re.sub(r'<[^>]+>', ' ', html[idx:idx+1000])
    text = ' '.join(text.split())
    print(f"{c}: {text[:150]}")
