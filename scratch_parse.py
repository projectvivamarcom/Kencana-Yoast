import urllib.request
import re

url = 'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-38454.css'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
css = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')

for block in css.split('}'):
    if 'overlay' in block and ('c4efe92' in block or '28fcdac' in block):
        print(block)

# Also check elementor background overlay in the whole css
for block in css.split('}'):
    if 'c4efe92' in block:
        print(block)
