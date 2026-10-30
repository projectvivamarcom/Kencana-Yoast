import os
from PIL import Image

image_list = [
    ("detail-produk-dekoratif-para-para.vue", "left", "center", "public/images/products/para-para/Group-48096602-1-scaled.jpg"),
    ("produk-sub-page-dekoratif-louvre.vue", "left", "center", "public/images/products/louvre/Group-48096510-1-scaled.png"),
    ("produk-sub-page-dekoratif-ceilling.vue", "left", "center", "assets/img/Group-48096920-1.jpg"),
    ("detail-produk-dekoratif-pintu-ruangan.vue", "right", "center", "public/assets/pintu/ruangan-classic/Group-48096569-1-scaled.jpg"),
    ("produk-sub-page-dekoratif-pintu-km.vue", "right", "center", "public/assets/pintu/km-classic/Group-48096581-1-scaled.jpg"),
    ("detail-produk-roofing-wailing-aksesoris-atap-lengkung.vue", "left", "center", "public/assets/roofing-walling/aksesoris/banner-nok-atap-lengkung.webp"),
    ("detail-produk-roofing-wailing-aksesoris-nokbulat.vue", "left", "center", "public/assets/roofing-walling/aksesoris/banner-nok-bulat.webp"),
    ("detail-produk-roofing-wailing-aksesoris-nokcropping.vue", "left", "center", "public/assets/roofing-walling/aksesoris/banner-nok-cropping.png"),
    ("detail-produk-roofing-wailing-atap-airclad.vue", "left", "center", "public/assets/roofing-walling/atap/airclad-banner.webp"),
    ("detail-produk-roofing-wailing-atap-atap-lengkung.vue", "left", "right center", "public/assets/roofing-walling/atap/atap-lengkung-banner.webp"),
    ("detail-produk-roofing-wailing-atap-ecosnap.vue", "right", "center right", "public/assets/roofing-walling/atap/banner-ecosnap.webp"),
    ("detail-produk-roofing-wailing-atap-kr10-760.vue", "left", "center", "public/assets/roofing-walling/atap/kr10-760-banner.webp"),
    ("detail-produk-roofing-wailing-atap-kr12-930.vue", "left", "center", "public/assets/roofing-walling/atap/kr12-930-banner.webp"),
    ("detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930.vue", "left", "center", "public/assets/roofing-walling/atap/kr9-680-kr10-760-kr12-930-banner.webp"),
    ("detail-produk-roofing-wailing-atap-lengkung-flora.vue", "left", "center", "public/assets/roofing-walling/atap/atap-lengkung-flora-banner.webp"),
    ("detail-produk-roofing-wailing-atap-trimlock.vue", "right", "center", "public/assets/roofing-walling/atap/trimlock-banner.webp"),
    ("detail-produk-roofing-wailing-genteng-genteng-cakra.vue", "left", "center", "public/assets/roofing-walling/genteng/banner-genteng-cakra.jpg"),
    ("detail-produk-roofing-wailing-genteng-genteng-klasik.vue", "left", "center right", "public/assets/roofing-walling/genteng/banner-genteng-klasik.png"),
    ("detail-produk-roofing-wailing-genteng-genteng-rocky.vue", "left", "center right", "public/assets/roofing-walling/genteng/genteng-rocky-banner.jpg"),
    ("detail-produk-roofing-wailing-genteng-genteng-tora-tora.vue", "left", "center", "public/assets/roofing-walling/genteng/banner-genteng-tora-tora.webp"),
    ("detail-produk-roofingwailing-atap-ecolip.vue", "left", "center", "public/assets/roofing-walling/atap/banner-ecoclip.jpg"),
    ("detail-produk-roofingwailing-atap-econine.vue", "right", "left center", "public/assets/roofing-walling/atap/econine-banner.webp"),
    ("detail-produk-roofingwailing-atap-ecospan-7501000.vue", "right", "center", "public/assets/roofing-walling/atap/hero/hero-ecospan.png"),
    ("detail-produk-roofingwailing-atap-ecotrim-1060.vue", "left", "center", "public/assets/roofing-walling/atap/banner-ecotrim.jpg"),
    ("detail-produk-roofingwailing-atap-gelombang-bulat.vue", "left", "center right", "public/assets/roofing-walling/atap/gelombang-bulat-banner.jpg"),
    ("detail-produk-roofingwailing-atap-kr3-760.vue", "left", "center right", "public/assets/roofing-walling/atap/kr3-760-banner.webp"),
    ("detail-produk-roofingwailing-atap-kr5-750.vue", "left", "center right", "public/assets/roofing-walling/atap/kr5-750-banner.webp"),
    ("detail-produk-roofingwailing-atap-upvc.vue", "left", "center", "public/assets/roofing-walling/atap/atap-upvc-banner.webp"),
    ("detail-produk-struktural-atap-nok-atap-standart.vue", "left", "center", "public/assets/roofing-walling/aksesoris/banner-nok-standart.webp"),
    ("detail-produk-struktural-atap-nok-genteng.vue", "left", "center", "public/assets/roofing-walling/aksesoris/banner-nok-genteng.webp"),
    ("detail-produk-struktural-atap-nok-spc.vue", "left", "center", "public/assets/roofing-walling/aksesoris/banner-nok-spc.webp"),
    ("detail-produk-struktural-atap-turbin-ventilator.vue", "left", "center", "public/assets/roofing-walling/aksesoris/banner-turbin-ventilator.webp"),
    ("detail-produk-struktural-baja-berat-cnp-baja-hitam.vue", "left", "center", "public/assets/struktural/exp-kanalum-praktis.jpg"),
    ("detail-produk-struktural-baja-berat-kanalum.vue", "left", "center", "public/assets/struktural/banner-kanalum-tech.webp"),
    ("detail-produk-struktural-rangka-atap-kanal-c.vue", "left", "center", "public/assets/struktural/hero-kanal-c-render.webp"),
    ("detail-produk-struktural-rangka-atap-reng.vue", "left", "center", "public/assets/struktural/hero-reng-asimetris.webp"),
    ("detail-produk-struktural-rangka-atap-shadow-line.vue", "right", "center", "public/assets/struktural/banner-shadow-line.jpg"),
    ("detail-produk-struktural-rangka-partisi-metal-stud.vue", "left", "center", "public/assets/struktural/anatomy-metal-stud-ringan.jpg"),
    ("detail-produk-struktural-rangka-partisi-urunner.vue", "left", "center", "public/assets/struktural/banner-u-runner-tech.jpg"),
    ("detail-produk-struktural-rangka-plafon-furing.vue", "right", "center", "public/assets/struktural/banner-furing-tech.webp"),
    ("detail-produk-struktural-rangka-plafon-hollow.vue", "left", "center", "public/assets/struktural/banner-hollow-tech.jpg"),
    ("detail-produk-struktural-rangka-plafon-wall-angle.vue", "right", "center", "public/assets/struktural/banner-wall-angle-tech.webp"),
    ("detail-produk-struktural-struktural-decking-ecodeck-nt.vue", "left", "center right", "public/assets/struktural/tech-banner-ecodeck_nt.png"),
    ("detail-produk-struktural-struktural-decking-ecodeck.vue", "left", "center", "public/assets/struktural/tech-banner-ecodeck.png"),
    ("detail-produk-struktural-struktural-decking-endstop.vue", "left", "center", "public/assets/struktural/tech-banner-endstop.jpg"),
    ("detail-produk-struktural-struktural-decking-kf-620.vue", "left", "center right", "public/assets/struktural/tech-banner-kf_620.png"),
    ("detail-produk-struktural-struktural-decking-wiremesh.vue", "left", "center", "public/assets/struktural/tech-banner-wiremesh.jpg"),
]

base_dir = 'frontend/website'

for page, align, bg_pos, rel_path in image_list:
    full_path = os.path.join(base_dir, rel_path)
    if not os.path.exists(full_path):
        continue
    im = Image.open(full_path).convert('RGB')
    w, h = im.size
    
    # Check where the main object is located horizontally in the image
    # We sample vertical slices at x = 0.05w, 0.1w, ..., 0.95w
    # and compare the slice variance / difference with background color
    # Background color is estimated from the four corners
    corners = [im.getpixel((5, 5)), im.getpixel((w-6, 5)), im.getpixel((5, h-6)), im.getpixel((w-6, h-6))]
    
    # For each x in [0..w-1], check if pixels in middle vertical band (0.25h .. 0.75h) differ from background
    col_activity = []
    step = max(1, w // 100)
    for x in range(0, w, step):
        diffs = []
        for y_f in [0.25, 0.35, 0.45, 0.5, 0.55, 0.65, 0.75]:
            y = int(h * y_f)
            p = im.getpixel((x, y))
            # min diff to any corner
            d = min(max(abs(p[0]-c[0]), abs(p[1]-c[1]), abs(p[2]-c[2])) for c in corners)
            diffs.append(d)
        avg_diff = sum(diffs) / len(diffs)
        col_activity.append((x / w, avg_diff))
    
    # Find active range (where avg_diff > 25)
    active_cols = [x_f for x_f, d in col_activity if d > 25]
    if active_cols:
        obj_min = min(active_cols)
        obj_max = max(active_cols)
    else:
        obj_min = 0.0
        obj_max = 1.0
        
    # Text region:
    # If align == 'left': text is roughly 0.08 to 0.42 (on 1366px screen with 440px width)
    # If align == 'right': text is roughly 0.58 to 0.92
    overlap = False
    action = ""
    
    if align == 'left':
        if obj_min < 0.42:
            overlap = True
            action = f"COLLISION: Object starts at {obj_min*100:.0f}%, text reaches 42%!"
    elif align == 'right':
        if obj_max > 0.58:
            overlap = True
            action = f"COLLISION: Object reaches {obj_max*100:.0f}%, text starts at 58%!"
            
    if overlap:
        print(f"!!! {page:<48} | ALIGN={align:<5} | OBJ={obj_min*100:4.1f}%..{obj_max*100:4.1f}% | {action}")
    else:
        print(f"    {page:<48} | ALIGN={align:<5} | OBJ={obj_min*100:4.1f}%..{obj_max*100:4.1f}% | OK")


