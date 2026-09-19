import os
import urllib.request
import re

urls = [
    # Hollow
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/04/Detail-Produk-Hollow-e1755678733923.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2026/07/spesifikasi-hollow-baru.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2026/07/spesifikasi-rangka-plafon.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096516-scaled.png",
    
    # Wall Angle
    "https://kencanaindonesia.co.id/wp-content/uploads/2026/07/spesifikasi-wall-angle-baru.png",
    
    # Shadow Line
    "https://kencanaindonesia.co.id/wp-content/uploads/2026/07/spesifikasi-shadow-line-baru.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Rectangle-1462.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096578.png",
    
    # Furing
    "https://kencanaindonesia.co.id/wp-content/uploads/2026/07/spesifikasi-furing-baru.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2026/07/spesifikasi-hollow-furing.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2026/07/spesifikasi-hanger-baru.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096549-scaled.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096567.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096560-scaled.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096568.png",
    "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096571.png"
]

out_dir = r"c:\Kencana-Yoast\frontend\website\scratch\plafon_imgs"
os.makedirs(out_dir, exist_ok=True)

for url in urls:
    filename = url.split('/')[-1]
    target_path = os.path.join(out_dir, filename)
    if not os.path.exists(target_path):
        try:
            print(f"Downloading {filename}...")
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as resp, open(target_path, 'wb') as out_f:
                out_f.write(resp.read())
            print(f"Saved {filename}")
        except Exception as e:
            print(f"Failed {filename}: {e}")
    else:
        print(f"Already exists: {filename}")
