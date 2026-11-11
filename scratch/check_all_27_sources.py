import os
from PIL import Image

cards = [
    # Hollow
    ('showcase-hollow-menopang-beban.png', 1),
    ('showcase-hollow-az100.png', 2),
    ('showcase-hollow-tahan-karat.png', 3),
    # Furing
    ('showcase-furing-suspensi-klip.png', 1),
    ('showcase-furing-profil.png', 2),
    ('showcase-furing-bracket.png', 3),
    # Wall Angle
    ('showcase-wall-angle-presisi.png', 1),
    ('showcase-wall-angle-tahan-korosi.png', 2),
    ('showcase-wall-angle-rapi.png', 3),
    # Shadow Line
    ('part-shadow-line-efek.png', 1),
    ('part-shadow-line-anti-retak.png', 2),
    ('part-shadow-line-zinium.png', 3),
    # Ecodeck
    ('showcase-ecodeck-sirip-pengaku.png', 1),
    ('showcase-ecodeck-plat-zinium.png', 2),
    ('showcase-ecodeck-sambungan-overlap.png', 3),
    # Ecodeck NT
    ('showcase-ecodeck-nt-rigid.png', 1),
    ('showcase-ecodeck-nt-praktis.png', 2),
    ('showcase-ecodeck-nt-sambungan-overlap.png', 3),
    # KF 620
    ('showcase-kf620-sirip-pengaku.webp', 1),
    ('showcase-kf620-hemat-beton.webp', 2),
    ('showcase-kf620-sambungan-overlap.webp', 3),
    # End Stop
    ('showcase-endstop-mencegah-luberan.png', 1),
    ('showcase-endstop-hasil-pengecoran.png', 2),
    ('showcase-endstop-material-zinium.png', 3),
    # Wire Mesh
    ('wiremesh-3d.png', 1),
    ('wiremesh-detail-las-presisi.png', 2),
    ('wiremesh-lembaran-siap-pasang.png', 3)
]

base = 'frontend/website/public/assets/struktural'

print(f"Checking {len(cards)} source images in {base}...")
for fname, card_num in cards:
    p = os.path.join(base, fname)
    if not os.path.exists(p):
        print(f"MISSING: {fname}")
        # check if .png or .webp exists
        alt_fname = fname.replace('.png', '.webp') if fname.endswith('.png') else fname.replace('.webp', '.png')
        alt_p = os.path.join(base, alt_fname)
        if os.path.exists(alt_p):
            print(f"   -> FOUND ALTERNATIVE: {alt_fname}")
    else:
        im = Image.open(p)
        print(f"[Card {card_num}] {fname:42} | size: {str(im.size):12} | mode: {im.mode}")
