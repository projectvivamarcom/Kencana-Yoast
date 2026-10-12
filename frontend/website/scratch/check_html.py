import urllib.request
import re

url = "http://localhost:3000/detail-produk-struktural-baja-berat-kanalum"
req = urllib.request.urlopen(url)
html = req.read().decode('utf-8')

# Search for banner background
print("Matches for banner-kanalum or exp-kanalum:")
for m in re.finditer(r'background-image:[^;]+', html):
    print("Found background-image:", m.group(0))

for m in re.finditer(r'/assets/struktural/[^"\'\s]+', html):
    print("Found asset:", m.group(0))
