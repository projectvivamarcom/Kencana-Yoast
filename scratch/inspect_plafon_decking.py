import os
import re

composables = [
    'useHollowPlafonProduct.ts',
    'useFuringProduct.ts',
    'useWallAngleProduct.ts',
    'useShadowLineProduct.ts',
    'useEcodeckProduct.ts',
    'useEcodeckNtProduct.ts',
    'useKf620Product.ts',
    'useEndStopProduct.ts',
    'useWireMeshProduct.ts'
]

base = 'frontend/website/composables'

for c in composables:
    path = os.path.join(base, c)
    if not os.path.exists(path):
        print(f"{c:30} | NOT FOUND")
        continue
    with open(path, 'r', encoding='utf-8') as f:
        text = f.read()
    print(f"=== {c} ===")
    
    # Find showcaseItems definition
    m = re.search(r'showcaseItems[\s\S]*?=\s*(?:computed<[^>]*>\(\s*\(\)\s*=>\s*)?\[([\s\S]*?)\]\s*(?:\)|;)', text)
    if m:
        block = m.group(1)
        # Find objects inside block
        obj_matches = re.findall(r'\{\s*id:\s*[\'"]([^\'"]+)[\'"][\s\S]*?title:\s*([^,\n]+)[\s\S]*?image:\s*[\'"]([^\'"]+)[\'"]', block)
        for obj_id, title, img in obj_matches:
            print(f"   [{obj_id}] Title: {title.strip()[:45]} | Image: {img}")
    else:
        print("   NO SHOWCASE ITEMS MATCHED")
