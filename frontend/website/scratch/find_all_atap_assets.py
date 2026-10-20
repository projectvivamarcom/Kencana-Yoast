import os

terms = ['lengkung', 'flora', 'trimlock', 'kr9', 'kr10', 'kr12', 'kr5', 'kr3', 'ecosnap', 'ecospan', 'ecotrim', 'econine', 'gelombang']
public_dir = 'frontend/website/public'

found = []
for root, dirs, files in os.walk(public_dir):
    for f in files:
        f_lower = f.lower()
        if any(t in f_lower for t in terms):
            rel_path = os.path.relpath(os.path.join(root, f), public_dir).replace('\\', '/')
            found.append(rel_path)

for item in sorted(found):
    print(item)
