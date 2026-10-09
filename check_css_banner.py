import re

with open('post-90104.css', 'r', encoding='utf-8', errors='ignore') as f:
    css = f.read()

classes = ['97e94e6', 'dcefb8c', 'a42237d', '41bcc28']
for c in classes:
    matches = re.findall(rf'([^{{]*{c}[^{{]*)\{{([^}}]+)\}}', css)
    print(f"=== CSS for {c} ===")
    for sel, b in matches:
        print(sel.strip())
        print("   ", b.strip())
