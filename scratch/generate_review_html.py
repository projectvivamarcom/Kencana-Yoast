import os
import glob

crops_dir = 'scratch/banner_crops'
files = sorted(glob.glob(os.path.join(crops_dir, '*.png')))

html = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Product Banners Review</title>
<style>
body { font-family: sans-serif; background: #111; color: #eee; margin: 20px; }
.card { background: #222; border-radius: 8px; margin-bottom: 24px; padding: 16px; border: 1px solid #333; }
.card h3 { margin: 0 0 8px 0; color: #fff; font-size: 16px; }
.card p { margin: 0 0 12px 0; color: #aaa; font-size: 13px; }
.img-wrap { max-width: 100%; overflow: hidden; border-radius: 4px; border: 1px solid #444; }
.img-wrap img { width: 100%; display: block; }
</style>
</head>
<body>
<h1>Product Banners Review (47 Pages)</h1>
"""

for f in files:
    name = os.path.basename(f)
    page_name = name.replace('.png', '')
    rel_src = 'banner_crops/' + name
    html += f"""
    <div class="card" id="{page_name}">
      <h3>{page_name}</h3>
      <div class="img-wrap">
        <img src="{rel_src}" alt="{page_name}" loading="lazy" />
      </div>
    </div>
    """

html += """
</body>
</html>
"""

with open('scratch/review_all_banners.html', 'w', encoding='utf-8') as fp:
    fp.write(html)

print("Generated scratch/review_all_banners.html")

