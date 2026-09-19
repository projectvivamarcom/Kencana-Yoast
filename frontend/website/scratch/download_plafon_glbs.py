import urllib.request
import os

glbs = [
    ("https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Hollow-40x40-1.glb", "Hollow-40x40-1.glb"),
    ("https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Wall-Angle-Lipat-Dengan-Embos.glb", "Wall-Angle-Lipat-Dengan-Embos.glb"),
    ("https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Shadow-Line.glb", "Shadow-Line.glb"),
    ("https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Furing-35x15-1.glb", "Furing-35x15-1.glb"),
    ("https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Hanger-Plafon.glb", "Hanger-Plafon.glb")
]

out_dir = r"c:\Kencana-Yoast\frontend\website\public\assets\struktural"
os.makedirs(out_dir, exist_ok=True)

for url, fn in glbs:
    target = os.path.join(out_dir, fn)
    if not os.path.exists(target):
        try:
            print(f"Downloading {fn}...")
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as resp, open(target, 'wb') as f:
                f.write(resp.read())
            print(f"Saved {fn} (size: {os.path.getsize(target)} bytes)")
        except Exception as e:
            print(f"Failed {fn}: {e}")
    else:
        print(f"Already exists: {fn} (size: {os.path.getsize(target)} bytes)")
