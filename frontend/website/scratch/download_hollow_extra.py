import urllib.request
import os

urls = [
    ("https://kencanaindonesia.co.id/wp-content/uploads/2026/07/spek-hollow-scaled.png", "spek-hollow-scaled.png"),
    ("https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096464-scaled.png", "Group-48096464-scaled.png"),
    ("https://kencanaindonesia.co.id/wp-content/uploads/2025/04/Hollow-2-tipe-1.jpg", "Hollow-2-tipe-1.jpg")
]

out_dir = r"c:\Kencana-Yoast\frontend\website\scratch\plafon_imgs"
for url, fn in urls:
    target = os.path.join(out_dir, fn)
    if not os.path.exists(target):
        try:
            print(f"Downloading {fn}...")
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as resp, open(target, 'wb') as f:
                f.write(resp.read())
            print(f"Saved {fn}")
        except Exception as e:
            print(f"Failed {fn}: {e}")
    else:
        print(f"Exists: {fn}")
