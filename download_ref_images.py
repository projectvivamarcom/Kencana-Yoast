import urllib.request
import os

urls = [
    'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096642-1-1-scaled.jpg',
    'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096790-3-Medium.png',
    'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096890-1-scaled.png',
    'https://kencanaindonesia.co.id/wp-content/uploads/2025/08/Group-48096988.png',
]

os.makedirs('temp_images', exist_ok=True)
headers = {'User-Agent': 'Mozilla/5.0'}

for u in urls:
    fname = os.path.basename(u)
    req = urllib.request.Request(u, headers=headers)
    target = os.path.join('temp_images', fname)
    with urllib.request.urlopen(req) as resp, open(target, 'wb') as f:
        f.write(resp.read())
    print(f"Downloaded {fname}, size: {os.path.getsize(target)} bytes")
