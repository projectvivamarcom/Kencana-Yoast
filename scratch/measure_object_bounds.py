import os
from PIL import Image

image_list = [
    ("detail-produk-dekoratif-para-para.vue", "public/images/products/para-para/Group-48096602-1-scaled.jpg"),
    ("produk-sub-page-dekoratif-louvre.vue", "public/images/products/louvre/Group-48096510-1-scaled.png"),
    ("produk-sub-page-dekoratif-ceilling.vue", "assets/img/Group-48096920-1.jpg"),
    ("detail-produk-dekoratif-pintu-ruangan.vue", "public/assets/pintu/ruangan-classic/Group-48096569-1-scaled.jpg"),
    ("produk-sub-page-dekoratif-pintu-km.vue", "public/assets/pintu/km-classic/Group-48096581-1-scaled.jpg"),
    ("detail-produk-roofing-wailing-aksesoris-atap-lengkung.vue", "public/assets/roofing-walling/aksesoris/banner-nok-atap-lengkung.webp"),
    ("detail-produk-roofing-wailing-aksesoris-nokbulat.vue", "public/assets/roofing-walling/aksesoris/banner-nok-bulat.webp"),
    ("detail-produk-roofing-wailing-aksesoris-nokcropping.vue", "public/assets/roofing-walling/aksesoris/banner-nok-cropping.png"),
    ("detail-produk-roofing-wailing-atap-airclad.vue", "public/assets/roofing-walling/atap/airclad-banner.webp"),
    ("detail-produk-roofing-wailing-atap-atap-lengkung.vue", "public/assets/roofing-walling/atap/atap-lengkung-banner.webp"),
    ("detail-produk-roofing-wailing-atap-ecosnap.vue", "public/assets/roofing-walling/atap/banner-ecosnap.webp"),
    ("detail-produk-roofing-wailing-atap-kr10-760.vue", "public/assets/roofing-walling/atap/kr10-760-banner.webp"),
    ("detail-produk-roofing-wailing-atap-kr12-930.vue", "public/assets/roofing-walling/atap/kr12-930-banner.webp"),
    ("detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930.vue", "public/assets/roofing-walling/atap/kr9-680-kr10-760-kr12-930-banner.webp"),
    ("detail-produk-roofing-wailing-atap-lengkung-flora.vue", "public/assets/roofing-walling/atap/atap-lengkung-flora-banner.webp"),
    ("detail-produk-roofing-wailing-atap-trimlock.vue", "public/assets/roofing-walling/atap/trimlock-banner.webp"),
    ("detail-produk-roofing-wailing-genteng-genteng-cakra.vue", "public/assets/roofing-walling/genteng/banner-genteng-cakra.jpg"),
    ("detail-produk-roofing-wailing-genteng-genteng-klasik.vue", "public/assets/roofing-walling/genteng/banner-genteng-klasik.png"),
    ("detail-produk-roofing-wailing-genteng-genteng-rocky.vue", "public/assets/roofing-walling/genteng/genteng-rocky-banner.jpg"),
    ("detail-produk-roofing-wailing-genteng-genteng-tora-tora.vue", "public/assets/roofing-walling/genteng/banner-genteng-tora-tora.webp"),
    ("detail-produk-roofingwailing-atap-ecolip.vue", "public/assets/roofing-walling/atap/banner-ecoclip.jpg"),
    ("detail-produk-roofingwailing-atap-econine.vue", "public/assets/roofing-walling/atap/econine-banner.webp"),
    ("detail-produk-roofingwailing-atap-ecospan-7501000.vue", "public/assets/roofing-walling/atap/hero/hero-ecospan.png"),
    ("detail-produk-roofingwailing-atap-ecotrim-1060.vue", "public/assets/roofing-walling/atap/banner-ecotrim.jpg"),
    ("detail-produk-roofingwailing-atap-gelombang-bulat.vue", "public/assets/roofing-walling/atap/gelombang-bulat-banner.jpg"),
    ("detail-produk-roofingwailing-atap-kr3-760.vue", "public/assets/roofing-walling/atap/kr3-760-banner.webp"),
    ("detail-produk-roofingwailing-atap-kr5-750.vue", "public/assets/roofing-walling/atap/kr5-750-banner.webp"),
    ("detail-produk-roofingwailing-atap-upvc.vue", "public/assets/roofing-walling/atap/atap-upvc-banner.webp"),
    ("detail-produk-struktural-atap-nok-atap-standart.vue", "public/assets/roofing-walling/aksesoris/banner-nok-standart.webp"),
    ("detail-produk-struktural-atap-nok-genteng.vue", "public/assets/roofing-walling/aksesoris/banner-nok-genteng.webp"),
    ("detail-produk-struktural-atap-nok-spc.vue", "public/assets/roofing-walling/aksesoris/banner-nok-spc.webp"),
    ("detail-produk-struktural-atap-turbin-ventilator.vue", "public/assets/roofing-walling/aksesoris/banner-turbin-ventilator.webp"),
    ("detail-produk-struktural-baja-berat-cnp-baja-hitam.vue", "public/assets/struktural/exp-kanalum-praktis.jpg"),
    ("detail-produk-struktural-baja-berat-kanalum.vue", "public/assets/struktural/banner-kanalum-tech.webp"),
    ("detail-produk-struktural-rangka-atap-kanal-c.vue", "public/assets/struktural/hero-kanal-c-render.webp"),
    ("detail-produk-struktural-rangka-atap-reng.vue", "public/assets/struktural/hero-reng-asimetris.webp"),
    ("detail-produk-struktural-rangka-atap-shadow-line.vue", "public/assets/struktural/banner-shadow-line.jpg"),
    ("detail-produk-struktural-rangka-partisi-metal-stud.vue", "public/assets/struktural/anatomy-metal-stud-ringan.jpg"),
    ("detail-produk-struktural-rangka-partisi-urunner.vue", "public/assets/struktural/banner-u-runner-tech.jpg"),
    ("detail-produk-struktural-rangka-plafon-furing.vue", "public/assets/struktural/banner-furing-tech.webp"),
    ("detail-produk-struktural-rangka-plafon-hollow.vue", "public/assets/struktural/banner-hollow-tech.jpg"),
    ("detail-produk-struktural-rangka-plafon-wall-angle.vue", "public/assets/struktural/banner-wall-angle-tech.webp"),
    ("detail-produk-struktural-struktural-decking-ecodeck-nt.vue", "public/assets/struktural/tech-banner-ecodeck_nt.png"),
    ("detail-produk-struktural-struktural-decking-ecodeck.vue", "public/assets/struktural/tech-banner-ecodeck.png"),
    ("detail-produk-struktural-struktural-decking-endstop.vue", "public/assets/struktural/tech-banner-endstop.jpg"),
    ("detail-produk-struktural-struktural-decking-kf-620.vue", "public/assets/struktural/tech-banner-kf_620.png"),
    ("detail-produk-struktural-struktural-decking-wiremesh.vue", "public/assets/struktural/tech-banner-wiremesh.jpg"),
]

for page, rel_path in image_list:
    full = os.path.join('frontend/website', rel_path)
    im = Image.open(full).convert('RGB')
    w, h = im.size
    
    # Check background color by looking at top-left, bottom-left, top-right, bottom-right corners
    tl = im.getpixel((5, 5))
    tr = im.getpixel((w - 6, 5))
    bl = im.getpixel((5, h - 6))
    br = im.getpixel((w - 6, h - 6))
    
    # We want to know:
    # 1. At what X (from 0 to 100%) does non-background content appear when scanning from LEFT?
    # 2. At what X does non-background content appear when scanning from RIGHT?
    
    # Scan from left:
    left_start = 1.0
    for x in range(0, w, max(1, w // 200)):
        diffs = []
        for y_f in [0.25, 0.35, 0.45, 0.5, 0.55, 0.65, 0.75]:
            y = int(h * y_f)
            p = im.getpixel((x, y))
            # diff from left corners (tl or bl)
            d = min(max(abs(p[0]-tl[0]), abs(p[1]-tl[1]), abs(p[2]-tl[2])),
                    max(abs(p[0]-bl[0]), abs(p[1]-bl[1]), abs(p[2]-bl[2])))
            diffs.append(d)
        if sum(diffs)/len(diffs) > 25:
            left_start = x / w
            break
            
    # Scan from right:
    right_start = 0.0
    for x in range(w - 1, 0, -max(1, w // 200)):
        diffs = []
        for y_f in [0.25, 0.35, 0.45, 0.5, 0.55, 0.65, 0.75]:
            y = int(h * y_f)
            p = im.getpixel((x, y))
            # diff from right corners (tr or br)
            d = min(max(abs(p[0]-tr[0]), abs(p[1]-tr[1]), abs(p[2]-tr[2])),
                    max(abs(p[0]-br[0]), abs(p[1]-br[1]), abs(p[2]-br[2])))
            diffs.append(d)
        if sum(diffs)/len(diffs) > 25:
            right_start = x / w
            break
            
    print(f"{page:<50} | Left_Start={left_start*100:4.1f}% | Right_End={right_start*100:4.1f}%")


