import re

with open('frontend/website/pages/kalkulator-kencana.vue', 'r', encoding='utf-8') as f:
    text = f.read()

imgs = re.findall(r'<img[^>]+(?:src|:src)=[\'"]([^\'"]+)[\'"]', text)
print('img tags in kalkulator-kencana.vue:', imgs)

# Also check for any SVG or other visual elements in the calculator
print('Other matches with img or svg:')
for line_no, line in enumerate(text.splitlines(), 1):
    if any(k in line for k in ['<img', 'imageSrc', 'tab.image', '.png', '.webp', '.jpg', '.svg']):
        if not any(skip in line for skip in ['lucide-vue-next', 'import']):
            print(f'Line {line_no}: {line.strip()[:100]}')

