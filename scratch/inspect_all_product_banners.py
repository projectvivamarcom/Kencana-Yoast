import os
import re

pages_dir = 'frontend/website/pages'
composables_dir = 'frontend/website/composables'

# First, collect all composables and their technicalBannerBg / technicalBannerText / etc.
composables = {}
for f in os.listdir(composables_dir):
    if f.endswith('.ts'):
        p = os.path.join(composables_dir, f)
        with open(p, 'r', encoding='utf-8') as fp:
            content = fp.read()
        
        # Look for banner bg
        bg_matches = re.findall(r'(?:technicalBannerBg|banner_bg_image|bannerBgImage|bannerBg)\s*:\s*[\'"`]([^\'"`]+)[\'"`]', content)
        # Look for banner text
        text_matches = re.findall(r'(?:technicalBannerText|banner_text|bannerText)\s*:\s*(?:isEn\.value\s*\?[^:]+:\s*)?[\'"`]([^\'"`]+)[\'"`]', content)
        # Look for align
        align_matches = re.findall(r'(?:technicalBannerAlign|bannerAlign|align)\s*:\s*[\'"`]([^\'"`]+)[\'"`]', content)
        
        composables[f] = {
            'bg': bg_matches[0] if bg_matches else None,
            'text': text_matches[0] if text_matches else None,
            'align': align_matches[0] if align_matches else None
        }

print(f"Loaded {len(composables)} composables.")

# Now check all product pages
product_pages = []
for root, dirs, files in os.walk(pages_dir):
    for f in files:
        if f.endswith('.vue'):
            p = os.path.join(root, f)
            with open(p, 'r', encoding='utf-8') as fp:
                content = fp.read()
            if 'TechnicalBanner' in content:
                # Find tag
                tag_match = re.search(r'<(\w*TechnicalBanner)[^>]*?(/?>)', content, re.DOTALL)
                tag_str = ''
                if tag_match:
                    start = tag_match.start()
                    end = content.find('/>', start)
                    if end == -1:
                        end = content.find('>', start)
                    tag_str = content[start:end+2]
                
                # Check which composable is imported
                comp_match = re.search(r'from\s+[\'"]~/composables/(\w+)[\'"]', content)
                comp_name = comp_match.group(1) + '.ts' if comp_match else None
                
                product_pages.append({
                    'file': f,
                    'path': p,
                    'tag': tag_str,
                    'composable': comp_name,
                    'comp_data': composables.get(comp_name) if comp_name else None
                })

print(f"Found {len(product_pages)} pages with TechnicalBanner.")
for p in product_pages:
    print(f"\n--- {p['file']} ---")
    print(f"Composable: {p['composable']}")
    print(f"Composable Data: {p['comp_data']}")
    print(f"Tag snippet: {p['tag'].strip()}")


