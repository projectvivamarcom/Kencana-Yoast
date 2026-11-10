import re

text = open('frontend/website/composables/useRoofingAtapProducts.ts', encoding='utf-8').read()
for m in re.findall(r"id:\s*'([^']+)',\s*name:\s*'([^']+)'", text):
    print(m)
