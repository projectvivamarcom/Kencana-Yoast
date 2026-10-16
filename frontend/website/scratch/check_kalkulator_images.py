import re

with open('frontend/website/pages/kalkulator-kencana.vue', 'r', encoding='utf-8') as f:
    text = f.read()

matches = re.findall(r'[\'"](/assets/[^\'"]+\.(?:png|webp|jpg|svg))[\'"]', text)
for m in sorted(set(matches)):
    print(m)
