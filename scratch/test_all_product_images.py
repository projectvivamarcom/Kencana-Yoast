import os
import re
from PIL import Image

routes = [
    ("detail-produk-dekoratif-para-para", "public/images/products/para-para/Group-48096602-1-scaled.jpg"),
    ("detail-produk-dekoratif-pintu-ruangan", "public/assets/pintu/ruangan-classic/Group-48096569-1-scaled.jpg"),
    ("detail-produk-pendukung-bubble-insulation", "public/assets/pendukung/Group-48096863-1-scaled.jpg"),
    ("detail-produk-pendukung-talang", "public/assets/pendukung/Group-48096616-1-scaled.jpg"),
    ("detail-produk-roofing-wailing-aksesoris-atap-lengkung", "public/assets/roofing-walling/aksesoris/banner-nok-atap-lengkung.webp"),
    ("detail-produk-roofing-wailing-aksesoris-nokbulat", "public/assets/roofing-walling/aksesoris/banner-nok-bulat.webp"),
    ("detail-produk-roofing-wailing-aksesoris-nokcropping", "public/assets/roofing-walling/aksesoris/banner-nok-cropping.png"),
    ("detail-produk-roofing-wailing-atap-airclad", "public/assets/roofing-walling/atap/airclad-banner.webp"),
    ("detail-produk-roofing-wailing-atap-atap-lengkung", "public/assets/roofing-walling/atap/atap-lengkung-banner.webp"),
    ("detail-produk-roofing-wailing-atap-ecosnap", "public/assets/roofing-walling/atap/banner-ecosnap.webp"),
    ("detail-produk-roofing-wailing-atap-kr10-760", "public/assets/roofing-walling/atap/kr10-760-banner.webp"),
    ("detail-produk-roofing-wailing-atap-kr12-930", "public/assets/roofing-walling/atap/kr12-930-banner.webp"),
    ("detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930", "public/assets/roofing-walling/atap/kr9-680-kr10-760-kr12-930-banner.webp"),
    ("detail-produk-roofing-wailing-atap-lengkung-flora", "public/assets/roofing-walling/atap/atap-lengkung-flora-banner.webp"),
    ("detail-produk-roofing-wailing-atap-trimlock", "public/assets/roofing-walling/atap/trimlock-banner.webp"),
    ("detail-produk-roofing-wailing-genteng-genteng-cakra", "public/assets/roofing-walling/genteng/banner-genteng-cakra.jpg"),
    ("detail-produk-roofing-wailing-genteng-genteng-klasik", "public/assets/roofing-walling/genteng/banner-genteng-klasik.png"),
    ("detail-produk-roofing-wailing-genteng-genteng-rocky", "public/assets/roofing-walling/genteng/genteng-rocky-banner.jpg"),
    ("detail-produk-roofing-wailing-genteng-genteng-tora-tora", "public/assets/roofing-walling/genteng/banner-genteng-tora-tora.webp"),
    ("detail-produk-roofingwailing-atap-ecolip", "public/assets/roofing-walling/atap/banner-ecoclip.jpg"),
    ("detail-produk-roofingwailing-atap-econine", "public/assets/roofing-walling/atap/econine-banner.webp"),
    ("detail-produk-roofingwailing-atap-ecospan-7501000", "public/assets/roofing-walling/atap/hero/hero-ecospan.png"),
    ("detail-produk-roofingwailing-atap-ecotrim-1060", "public/assets/roofing-walling/atap/banner-ecotrim.jpg"),
    ("detail-produk-roofingwailing-atap-gelombang-bulat", "public/assets/roofing-walling/atap/gelombang-bulat-banner.jpg"),
    ("detail-produk-roofingwailing-atap-kr3-760", "public/assets/roofing-walling/atap/kr3-760-banner.webp"),
    ("detail-produk-roofingwailing-atap-kr5-750", "public/assets/roofing-walling/atap/kr5-750-banner.webp"),
    ("detail-produk-roofingwailing-atap-upvc", "public/assets/roofing-walling/atap/atap-upvc-banner.webp"),
    ("detail-produk-struktural-atap-nok-atap-standart", "public/assets/roofing-walling/aksesoris/banner-nok-standart.webp"),
    ("detail-produk-struktural-atap-nok-genteng", "public/assets/roofing-walling/aksesoris/banner-nok-genteng.webp"),
    ("detail-produk-struktural-atap-nok-spc", "public/assets/roofing-walling/aksesoris/banner-nok-spc.webp"),
    ("detail-produk-struktural-atap-turbin-ventilator", "public/assets/roofing-walling/aksesoris/banner-turbin-ventilator.webp"),
    ("detail-produk-struktural-baja-berat-cnp-baja-hitam", "public/assets/struktural/exp-kanalum-praktis.jpg"),
    ("detail-produk-struktural-baja-berat-kanalum", "public/assets/struktural/banner-kanalum-tech.webp"),
    ("detail-produk-struktural-green-house-spring-clip", "public/assets/greenhouse/spring-clip-technical-banner.jpg"),
    ("detail-produk-struktural-pipa-galvanis", "public/assets/struktural/tech-banner-pipa-galvanis.png"),
    ("detail-produk-struktural-rangka-atap-kanal-c", "public/assets/struktural/hero-kanal-c-render.webp"),
    ("detail-produk-struktural-rangka-atap-reng", "public/assets/struktural/hero-reng-asimetris.webp"),
    ("detail-produk-struktural-rangka-atap-shadow-line", "public/assets/struktural/banner-shadow-line.jpg"),
    ("detail-produk-struktural-rangka-partisi-metal-stud", "public/assets/struktural/anatomy-metal-stud-ringan.jpg"),
    ("detail-produk-struktural-rangka-partisi-urunner", "public/assets/struktural/banner-u-runner-tech.jpg"),
    ("detail-produk-struktural-rangka-plafon-furing", "public/assets/struktural/banner-furing-tech.webp"),
    ("detail-produk-struktural-rangka-plafon-hollow", "public/assets/struktural/banner-hollow-tech.jpg"),
    ("detail-produk-struktural-rangka-plafon-wall-angle", "public/assets/struktural/banner-wall-angle-tech.webp"),
    ("detail-produk-struktural-struktural-decking-ecodeck-nt", "public/assets/struktural/tech-banner-ecodeck_nt.png"),
    ("detail-produk-struktural-struktural-decking-ecodeck", "public/assets/struktural/tech-banner-ecodeck.png"),
    ("detail-produk-struktural-struktural-decking-endstop", "public/assets/struktural/tech-banner-endstop.jpg"),
    ("detail-produk-struktural-struktural-decking-kf-620", "public/assets/struktural/tech-banner-kf_620.png"),
    ("detail-produk-struktural-struktural-decking-wiremesh", "public/assets/struktural/tech-banner-wiremesh.jpg"),
    ("produk-sub-page-dekoratif-ceilling", "assets/img/Group-48096920-1.jpg"),
    ("produk-sub-page-dekoratif-louvre", "public/images/products/louvre/Group-48096510-1-scaled.png"),
    ("produk-sub-page-dekoratif-pintu-km", "public/assets/pintu/km-classic/Group-48096581-1-scaled.jpg")
]

print(f"{'ROUTE':<45} | {'LEFT 0-35%':<12} | {'RIGHT 65-100%':<14} | {'RECOMMENDED SIDE'}")
print("-" * 90)

for route, rel_img in routes:
    full = os.path.join('frontend/website', rel_img)
    if not os.path.exists(full):
        # try without public
        full = os.path.join('frontend/website', rel_img.replace('public/', ''))
    if not os.path.exists(full):
        print(f"{route:<45} | FILE NOT FOUND: {rel_img}")
        continue
        
    im = Image.open(full).convert('RGB')
    w, h = im.size
    
    # Calculate visual activity / detail on the LEFT 35% vs RIGHT 35% in vertical middle (y=0.25..0.75)
    # Variance or difference from corner background
    tl = im.getpixel((2, 2))
    tr = im.getpixel((w - 3, 2))
    
    left_diffs = []
    for x in range(0, int(w * 0.35), max(1, w // 100)):
        for y in range(int(h * 0.25), int(h * 0.75), max(1, h // 20)):
            p = im.getpixel((x, y))
            d = max(abs(p[0]-tl[0]), abs(p[1]-tl[1]), abs(p[2]-tl[2]))
            left_diffs.append(d)
    left_score = sum(left_diffs) / len(left_diffs) if left_diffs else 0
    
    right_diffs = []
    for x in range(int(w * 0.65), w, max(1, w // 100)):
        for y in range(int(h * 0.25), int(h * 0.75), max(1, h // 20)):
            p = im.getpixel((x, y))
            d = max(abs(p[0]-tr[0]), abs(p[1]-tr[1]), abs(p[2]-tr[2]))
            right_diffs.append(d)
    right_score = sum(right_diffs) / len(right_diffs) if right_diffs else 0
    
    # Also check vertical profile for greenhouse-like horizontal bars
    # If middle is high activity but bottom is completely dark/flat:
    bot_diffs = []
    for x in range(int(w * 0.2), int(w * 0.8), max(1, w // 50)):
        for y in range(int(h * 0.75), int(h * 0.95), max(1, h // 20)):
            p = im.getpixel((x, y))
            bot_diffs.append(p[0] + p[1] + p[2])
    avg_bot_brightness = sum(bot_diffs) / len(bot_diffs) if bot_diffs else 999
    
    rec = "TEXT ON LEFT"
    if left_score > right_score + 10:
        rec = "TEXT ON RIGHT (Product is on LEFT!)"
    elif right_score > left_score + 10:
        rec = "TEXT ON LEFT  (Product is on RIGHT)"
    else:
        rec = "CHECK MANUALLY"
        
    extra = ""
    if avg_bot_brightness < 120 and 'green-house' in route:
        extra = " [USE VPOS=BOTTOM]"
        
    print(f"{route:<45} | L_score={left_score:4.1f} | R_score={right_score:4.1f}  | {rec}{extra}")

