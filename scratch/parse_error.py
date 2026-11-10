import urllib.request
import re

try:
    req = urllib.request.Request('http://localhost:3000/detail-produk-roofingwailing-atap-kr5-750', headers={'User-Agent': 'Mozilla/5.0'})
    res = urllib.request.urlopen(req)
except urllib.error.HTTPError as e:
    html = e.read().decode('utf-8')
    # extract error description
    print('Length:', len(html))
    # look for pre or message
    for m in re.findall(r'<pre[^>]*>(.*?)</pre>', html, re.DOTALL):
        print('PRE:', m[:500])
    for m in re.findall(r'<h\d[^>]*>(.*?)</h\d>', html, re.DOTALL):
        print('H:', m)
    # search error text
    idx = html.find('error')
    while idx != -1:
        print(html[idx:idx+200])
        idx = html.find('error', idx+200)
