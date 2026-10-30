import os
import re
from PIL import Image

# Search all vue files in pages and components/product
routes = []

pages_dir = 'frontend/website/pages'
for f in os.listdir(pages_dir):
    if not f.endswith('.vue'): continue
    full = os.path.join(pages_dir, f)
    with open(full, 'r', encoding='utf-8') as fp:
        c = fp.read()
    
    route = f.replace('.vue', '')
    if route == 'index': continue
    
    # Check if this page has TechnicalBanner directly or via another component
    banner_match = re.search(r'<([A-Za-z0-9]+TechnicalBanner[^>]*)', c)
    if banner_match:
        routes.append({
            'page': f,
            'route': route,
            'file': full,
            'tag': banner_match.group(1)
        })
    else:
        # Check if it imports a ProductPage
        page_comp_match = re.search(r'import\s+([A-Za-z0-9]+ProductPage|[A-Za-z0-9]+Page)\s+from\s+[\'"]([^\'"]+)[\'"]', c)
        if page_comp_match:
            comp_name = page_comp_match.group(1)
            comp_rel = page_comp_match.group(2).replace('~/', 'frontend/website/')
            if not comp_rel.endswith('.vue'): comp_rel += '.vue'
            if os.path.exists(comp_rel):
                with open(comp_rel, 'r', encoding='utf-8') as cfp:
                    cc = cfp.read()
                cb_match = re.search(r'<([A-Za-z0-9]+TechnicalBanner[^>]*)', cc)
                if cb_match:
                    routes.append({
                        'page': f,
                        'route': route,
                        'file': comp_rel,
                        'tag': cb_match.group(1),
                        'wrapper_page': f
                    })

print(f"Total product pages identified: {len(routes)}")
for r in routes:
    print(f"Route: {r['route']} | File: {r['file']} | Tag: {r['tag'][:40]}")

