import urllib.request
import os

images = [
    ("award-kencana-1024x864.jpg", "https://kencanaindonesia.co.id/wp-content/uploads/2026/05/award-kencana-1024x864.jpg"),
    ("sni-dkk@3x-1024x200.png", "https://kencanaindonesia.co.id/wp-content/uploads/2026/05/sni-dkk@3x-1024x200.png"),
    ("logo-GPA-2024-2.png", "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/logo-GPA-2024-2.png"),
    ("logo-tidak-tipu-tipu.png", "https://kencanaindonesia.co.id/wp-content/uploads/2025/05/logo-tidak-tipu-tipu.png"),
    ("Kencana-Store-1-1.png", "https://kencanaindonesia.co.id/wp-content/uploads/2017/04/Kencana-Store-1-1.png"),
    ("Mask-group-3-4.png", "https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Mask-group-3-4.png"),
    ("mican_001.webp", "https://kencanaindonesia.co.id/wp-content/uploads/2026/06/mican_001.webp")
]

os.makedirs("scratch/downloaded", exist_ok=True)
for name, url in images:
    path = os.path.join("scratch/downloaded", name)
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        data = urllib.request.urlopen(req, timeout=15).read()
        with open(path, "wb") as f:
            f.write(data)
        print(f"Downloaded {name} ({len(data)} bytes)")
    except Exception as e:
        print(f"Failed {name}: {e}")
