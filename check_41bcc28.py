import re

with open('ref_page.html', 'r', encoding='utf-8', errors='ignore') as f:
    html = f.read()

idx = html.find('elementor-element-41bcc28')
print("HTML of container 41bcc28:")
print(html[idx:idx+2500])
