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
    
    # Calculate column brightness / color variance to see left vs right
    # Divide image into 10 vertical bands
    band_means = []
    band_std = []
    band_w = w / 10
    for i in range(10):
        x0 = int(i * band_w)
        x1 = int((i + 1) * band_w)
        # sample pixels in this band (middle 60% height)
        pixels = []
        for x in range(x0, x1, max(1, (x1-x0)//5)):
            for y in range(int(h * 0.2), int(h * 0.8), max(1, int(h * 0.1))):
                pixels.append(im.getpixel((x, y)))
        # mean grayscale
        grays = [(p[0]*0.299 + p[1]*0.587 + p[2]*0.114) for p in pixels]
        mean_g = sum(grays) / len(grays)
        var_g = sum((g - mean_g)**2 for g in grays) / len(grays)
        band_means.append(mean_g)
        band_std.append(var_g ** 0.5)
        
    # Contrast: compare left half (bands 0..3) vs right half (bands 6..9)
    left_var = sum(band_std[0:4]) / 4
    right_var = sum(band_std[6:10]) / 4
    left_mean = sum(band_means[0:4]) / 4
    right_mean = sum(band_means[6:10]) / 4
    
    print(f"{page:<48} | Left Var={left_var:5.1f} (Mean={left_mean:5.1f}) | Right Var={right_var:5.1f} (Mean={right_mean:5.1f})")

