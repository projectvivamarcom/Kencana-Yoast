import os, re

composables_dir = 'frontend/website/composables'
for f in sorted(os.listdir(composables_dir)):
    if f.endswith('.ts'):
        p = os.path.join(composables_dir, f)
        with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
            c = fp.read()
        m = re.search(r'const accessories[^=]*=\s*\[(.*?)\]\s*(?:const|\n\s*//|\n\s*return)', c, re.DOTALL)
        if m:
            block = m.group(1)
            # count '{' at top level
            names = re.findall(r'name:\s*[\'"`]([^\'"`]+)[\'"`]', block)
            print(f"{f}: {len(names)} items -> {names}")
