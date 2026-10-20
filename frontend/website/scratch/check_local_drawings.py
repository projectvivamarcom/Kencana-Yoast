import os

live_files = [
    'Detail-Produk-Ecoclip-1.png',
    'Group-48096729-1-e1761535589459.png',
    'Detail-Produk-Ecosnap.png',
    'spek-2D-ecospan.png',
    'Detail-Produk-Ecotrim-1060.png',
    'pop-up-detail-produk-e1755539666693.png',
    'Detail-Produk-KR3-760-scaled-e1755539909199.png',
    'Detail-produk-KR5-750-e1755540078711.png',
    'Mask-group-3.png',
    'Group-48096889-1-e1755541533687.png',
    'Group-48096890-2-e1755542046868.png',
    '2D-Atap-KR12.png',
    'Group-48096785-1-e1755542229806.png',
    'Group-48096786-2.png',
    'Detail-Produk-uPVC-e1755542968771.png',
    'Group-48096786-1-e1755543128622.png'
]

public_dir = 'frontend/website/public'
for lf in live_files:
    found = []
    # match by filename or partial
    base = lf.split('-e17')[0].split('-scaled')[0]
    for root, dirs, files in os.walk(public_dir):
        for f in files:
            if base.lower() in f.lower() or lf.lower() == f.lower():
                found.append(os.path.relpath(os.path.join(root, f), public_dir).replace('\\', '/'))
    print(f"{lf:45} -> {found}")
