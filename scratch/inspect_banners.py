import os
import re

print("=== Scanning Pages ===")
pages_dir = 'frontend/website/pages'
for root, dirs, files in os.walk(pages_dir):
    for f in files:
        if f.endswith('.vue'):
            p = os.path.join(root, f)
            with open(p, 'r', encoding='utf-8') as fp:
                content = fp.read()
            # Find technical banner tag and its attributes
            match = re.search(r'<(\w*TechnicalBanner)[^>]*?>', content, re.DOTALL)
            if match:
                banner_tag = match.group(0)
                # also look at following lines if self-closing or multi-line
                full_tag = content[match.start():content.find('/>', match.start())+2]
                print(f"\nPAGE: {f}")
                print(f"TAG:\n{full_tag}")


