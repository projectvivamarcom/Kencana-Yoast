import re

files = [
    ('Hollow', r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15564\content.md'),
    ('Wall Angle', r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15565\content.md'),
    ('Shadow Line', r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15566\content.md'),
    ('Furing', r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15567\content.md')
]

for name, path in files:
    print(f"\n{'='*30} {name} {'='*30}")
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        html = f.read()
    
    # find all images with src or data-src
    img_matches = re.findall(r'<img[^>]+(?:src|data-src)=["\']([^"\']+)["\']', html)
    product_imgs = [img for img in img_matches if 'wp-content/uploads' in img and not any(x in img for x in ['logo', 'mican', 'cropped-logo'])]
    print("PRODUCT IMAGES:")
    for img in sorted(list(set(product_imgs))):
        print("  -", img)
    
    # Extract sections by looking for elementor-widget-container text
    widgets = re.findall(r'<div class="elementor-widget-container">(.*?)</div>', html, re.DOTALL)
    print("\nWIDGET CONTENTS:")
    for w in widgets:
        clean_w = re.sub(r'<[^>]+>', ' ', w)
        clean_w = re.sub(r'\s+', ' ', clean_w).strip()
        if len(clean_w) > 5 and not any(x in clean_w for x in ['MonsterInsights', 'gtag', 'Dapatkan Update', 'JL. Bubutan', 'Tanya MiCan']):
            print("  >", clean_w)
