import urllib.request
import os

downloads = [
    ('Detail-Produk-Ecosnap.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Detail-Produk-Ecosnap.png'),
    ('spek-2D-ecospan.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/10/spek-2D-ecospan.png'),
    ('Detail-Produk-Ecotrim-1060.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/04/Detail-Produk-Ecotrim-1060.png'),
    ('Detail-Produk-Econine.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096729-1-e1761535589459.png'),
    ('Detail-Produk-Gelombang-Bulat.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/pop-up-detail-produk-e1755539666693.png'),
    ('Detail-Produk-KR3-760.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Detail-Produk-KR3-760-scaled-e1755539909199.png'),
    ('Detail-Produk-KR5-750.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Detail-produk-KR5-750-e1755540078711.png'),
    ('Detail-Produk-Trimlock.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/10/Mask-group-3.png'),
    ('Detail-Produk-KR9-680.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096889-1-e1755541533687.png'),
    ('Detail-Produk-KR10-760.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/06/Group-48096890-2-e1755542046868.png'),
    ('Detail-Produk-KR12-930.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/10/2D-Atap-KR12.png'),
    ('Detail-Produk-Atap-Lengkung.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096785-1-e1755542229806.png'),
    ('Detail-Produk-Lengkung-Flora.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096786-2.png'),
    ('Detail-Produk-uPVC.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Detail-Produk-uPVC-e1755542968771.png'),
    ('Detail-Produk-Airclad.png', 'https://kencanaindonesia.co.id/wp-content/uploads/2025/08/Group-48096786-1-e1755543128622.png')
]

dest_dir = 'frontend/website/public/assets/roofing-walling/atap'
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

for fname, url in downloads:
    dest_path = os.path.join(dest_dir, fname)
    print(f"Downloading {fname} from {url}...")
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = resp.read()
            with open(dest_path, 'wb') as f:
                f.write(data)
            print(f"  OK! Size: {len(data)} bytes")
    except Exception as e:
        print(f"  FAILED: {e}")
