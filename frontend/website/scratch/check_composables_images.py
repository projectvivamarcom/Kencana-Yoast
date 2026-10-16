import os
import re

composables_dir = 'frontend/website/composables'
for f in sorted(os.listdir(composables_dir)):
    if f.startswith('use') and f.endswith('.ts'):
        p = os.path.join(composables_dir, f)
        with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
            content = fp.read()
            side = re.findall(r'sideImage:\s*[\'"]([^\'"]+)[\'"]', content)
            horiz = re.findall(r'horizontalProductImage:\s*[\'"]([^\'"]+)[\'"]', content)
            if side or horiz:
                print(f'{f}:')
                if side: print(f'  sideImage: {side}')
                if horiz: print(f'  horizontalProductImage: {horiz}')
