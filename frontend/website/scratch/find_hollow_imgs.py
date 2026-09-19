import re

with open(r'C:\Users\KENCANA\.gemini\antigravity\brain\c46dfd81-9194-4f61-ae8f-c2a88dc0c721\.system_generated\steps\15564\content.md', 'r', encoding='utf-8', errors='ignore') as f:
    hollow_html = f.read()

imgs = re.findall(r'https://kencanaindonesia\.co\.id/wp-content/uploads/[^"\'\s)]+', hollow_html)
print("All images in Hollow content:")
for img in sorted(list(set(imgs))):
    print("  -", img)
