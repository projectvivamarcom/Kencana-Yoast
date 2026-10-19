import os, re

for root, dirs, files in os.walk('frontend/website'):
    for file in files:
        if file.endswith('.vue'):
            p = os.path.join(root, file)
            with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
                c = fp.read()
            if 'aksesori' in c.lower() or 'accessor' in c.lower() or 'penunjang' in c.lower():
                lines = c.splitlines()
                has_grid = False
                for l in lines:
                    if 'grid-cols' in l and ('aksesor' in c.lower() or 'Accessories' in p):
                        if not has_grid:
                            print(p)
                            has_grid = True
                        print('  ', l.strip())
