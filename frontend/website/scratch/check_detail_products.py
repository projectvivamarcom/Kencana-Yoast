import re

with open('frontend/website/composables/useRoofingAtapDetailProducts.ts', 'r', encoding='utf-8') as f:
    content = f.read()

products = content.split('id: \'')
for p in products[1:]:
    pid = p.split('\'')[0]
    name_m = re.search(r'name:\s*[\'"]([^\'"]+)[\'"]', p)
    tech_m = re.search(r'technicalDrawingImage:\s*[\'"]([^\'"]+)[\'"]', p)
    name = name_m.group(1) if name_m else '?'
    tech = tech_m.group(1) if tech_m else 'None'
    print(f"{pid:20} | {name:25} | {tech}")
