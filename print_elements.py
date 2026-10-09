import re

with open('ref_page.html', 'r', encoding='utf-8', errors='ignore') as f:
    html = f.read()

def print_element(el_id):
    print("="*80)
    print(f"ELEMENT: {el_id}")
    pattern = rf'<div [^>]*class="[^"]*{el_id}[^"]*"[^>]*>'
    m = re.search(pattern, html)
    if m:
        start = m.start()
        # print next 2500 chars
        print(html[start:start+2500])
    else:
        print("Not found")

print_element('elementor-element-8ce3916')
print_element('elementor-element-787c32c')
print_element('elementor-element-97e94e6')
