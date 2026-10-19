import os, re

def search(dirpath):
    for root, dirs, files in os.walk(dirpath):
        for f in files:
            if f.endswith('.vue'):
                p = os.path.join(root, f)
                with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
                    content = fp.read()
                matches = [l.strip() for l in content.splitlines() if re.search(r'<[A-Za-z0-9]*Accessories|id=["\'][^"\']*aksesor|Aksesori', l, re.I)]
                if matches:
                    print(p)
                    for m in matches[:4]:
                        print('  ', m)

search('frontend/website/components/product')
search('frontend/website/pages')
