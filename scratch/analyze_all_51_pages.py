import os
import re
from PIL import Image

routes = [
    ("detail-produk-dekoratif-para-para", "frontend/website/pages/detail-produk-dekoratif-para-para.vue"),
    ("detail-produk-dekoratif-pintu-ruangan", "frontend/website/pages/detail-produk-dekoratif-pintu-ruangan.vue"),
    ("detail-produk-pendukung-bubble-insulation", "frontend/website/components/product/pendukung/InsulasiProductPage.vue"),
    ("detail-produk-pendukung-talang", "frontend/website/components/product/pendukung/TalangProductPage.vue"),
    ("detail-produk-roofing-wailing-aksesoris-atap-lengkung", "frontend/website/pages/detail-produk-roofing-wailing-aksesoris-atap-lengkung.vue"),
    ("detail-produk-roofing-wailing-aksesoris-nokbulat", "frontend/website/pages/detail-produk-roofing-wailing-aksesoris-nokbulat.vue"),
    ("detail-produk-roofing-wailing-aksesoris-nokcropping", "frontend/website/pages/detail-produk-roofing-wailing-aksesoris-nokcropping.vue"),
    ("detail-produk-roofing-wailing-atap-airclad", "frontend/website/pages/detail-produk-roofing-wailing-atap-airclad.vue"),
    ("detail-produk-roofing-wailing-atap-atap-lengkung", "frontend/website/pages/detail-produk-roofing-wailing-atap-atap-lengkung.vue"),
    ("detail-produk-roofing-wailing-atap-ecosnap", "frontend/website/pages/detail-produk-roofing-wailing-atap-ecosnap.vue"),
    ("detail-produk-roofing-wailing-atap-kr10-760", "frontend/website/pages/detail-produk-roofing-wailing-atap-kr10-760.vue"),
    ("detail-produk-roofing-wailing-atap-kr12-930", "frontend/website/pages/detail-produk-roofing-wailing-atap-kr12-930.vue"),
    ("detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930", "frontend/website/pages/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930.vue"),
    ("detail-produk-roofing-wailing-atap-lengkung-flora", "frontend/website/pages/detail-produk-roofing-wailing-atap-lengkung-flora.vue"),
    ("detail-produk-roofing-wailing-atap-trimlock", "frontend/website/pages/detail-produk-roofing-wailing-atap-trimlock.vue"),
    ("detail-produk-roofing-wailing-genteng-genteng-cakra", "frontend/website/pages/detail-produk-roofing-wailing-genteng-genteng-cakra.vue"),
    ("detail-produk-roofing-wailing-genteng-genteng-klasik", "frontend/website/pages/detail-produk-roofing-wailing-genteng-genteng-klasik.vue"),
    ("detail-produk-roofing-wailing-genteng-genteng-rocky", "frontend/website/pages/detail-produk-roofing-wailing-genteng-genteng-rocky.vue"),
    ("detail-produk-roofing-wailing-genteng-genteng-tora-tora", "frontend/website/pages/detail-produk-roofing-wailing-genteng-genteng-tora-tora.vue"),
    ("detail-produk-roofingwailing-atap-ecolip", "frontend/website/pages/detail-produk-roofingwailing-atap-ecolip.vue"),
    ("detail-produk-roofingwailing-atap-econine", "frontend/website/pages/detail-produk-roofingwailing-atap-econine.vue"),
    ("detail-produk-roofingwailing-atap-ecospan-7501000", "frontend/website/pages/detail-produk-roofingwailing-atap-ecospan-7501000.vue"),
    ("detail-produk-roofingwailing-atap-ecotrim-1060", "frontend/website/pages/detail-produk-roofingwailing-atap-ecotrim-1060.vue"),
    ("detail-produk-roofingwailing-atap-gelombang-bulat", "frontend/website/pages/detail-produk-roofingwailing-atap-gelombang-bulat.vue"),
    ("detail-produk-roofingwailing-atap-kr3-760", "frontend/website/pages/detail-produk-roofingwailing-atap-kr3-760.vue"),
    ("detail-produk-roofingwailing-atap-kr5-750", "frontend/website/pages/detail-produk-roofingwailing-atap-kr5-750.vue"),
    ("detail-produk-roofingwailing-atap-upvc", "frontend/website/pages/detail-produk-roofingwailing-atap-upvc.vue"),
    ("detail-produk-struktural-atap-nok-atap-standart", "frontend/website/pages/detail-produk-struktural-atap-nok-atap-standart.vue"),
    ("detail-produk-struktural-atap-nok-genteng", "frontend/website/pages/detail-produk-struktural-atap-nok-genteng.vue"),
    ("detail-produk-struktural-atap-nok-spc", "frontend/website/pages/detail-produk-struktural-atap-nok-spc.vue"),
    ("detail-produk-struktural-atap-turbin-ventilator", "frontend/website/pages/detail-produk-struktural-atap-turbin-ventilator.vue"),
    ("detail-produk-struktural-baja-berat-cnp-baja-hitam", "frontend/website/pages/detail-produk-struktural-baja-berat-cnp-baja-hitam.vue"),
    ("detail-produk-struktural-baja-berat-kanalum", "frontend/website/pages/detail-produk-struktural-baja-berat-kanalum.vue"),
    ("detail-produk-struktural-green-house-spring-clip", "frontend/website/components/product/greenhouse/GreenhouseProductPage.vue"),
    ("detail-produk-struktural-pipa-galvanis", "frontend/website/components/product/pipa-galvanis/PipaGalvanisPage.vue"),
    ("detail-produk-struktural-rangka-atap-kanal-c", "frontend/website/pages/detail-produk-struktural-rangka-atap-kanal-c.vue"),
    ("detail-produk-struktural-rangka-atap-reng", "frontend/website/pages/detail-produk-struktural-rangka-atap-reng.vue"),
    ("detail-produk-struktural-rangka-atap-shadow-line", "frontend/website/pages/detail-produk-struktural-rangka-atap-shadow-line.vue"),
    ("detail-produk-struktural-rangka-partisi-metal-stud", "frontend/website/pages/detail-produk-struktural-rangka-partisi-metal-stud.vue"),
    ("detail-produk-struktural-rangka-partisi-urunner", "frontend/website/pages/detail-produk-struktural-rangka-partisi-urunner.vue"),
    ("detail-produk-struktural-rangka-plafon-furing", "frontend/website/pages/detail-produk-struktural-rangka-plafon-furing.vue"),
    ("detail-produk-struktural-rangka-plafon-hollow", "frontend/website/pages/detail-produk-struktural-rangka-plafon-hollow.vue"),
    ("detail-produk-struktural-rangka-plafon-wall-angle", "frontend/website/pages/detail-produk-struktural-rangka-plafon-wall-angle.vue"),
    ("detail-produk-struktural-struktural-decking-ecodeck-nt", "frontend/website/pages/detail-produk-struktural-struktural-decking-ecodeck-nt.vue"),
    ("detail-produk-struktural-struktural-decking-ecodeck", "frontend/website/pages/detail-produk-struktural-struktural-decking-ecodeck.vue"),
    ("detail-produk-struktural-struktural-decking-endstop", "frontend/website/pages/detail-produk-struktural-struktural-decking-endstop.vue"),
    ("detail-produk-struktural-struktural-decking-kf-620", "frontend/website/pages/detail-produk-struktural-struktural-decking-kf-620.vue"),
    ("detail-produk-struktural-struktural-decking-wiremesh", "frontend/website/pages/detail-produk-struktural-struktural-decking-wiremesh.vue"),
    ("produk-sub-page-dekoratif-ceilling", "frontend/website/pages/produk-sub-page-dekoratif-ceilling.vue"),
    ("produk-sub-page-dekoratif-louvre", "frontend/website/pages/produk-sub-page-dekoratif-louvre.vue"),
    ("produk-sub-page-dekoratif-pintu-km", "frontend/website/pages/produk-sub-page-dekoratif-pintu-km.vue")
]

# Find composable mapped to each page to get technicalBannerBg
print(f"Total pages: {len(routes)}")
for route, path in routes:
    with open(path, 'r', encoding='utf-8') as fp:
        c = fp.read()
    
    # check align
    align_m = re.search(r'align=[\'"]([^\'"]+)[\'"]', c)
    align = align_m.group(1) if align_m else 'left (default)'
    
    # check vertical-position
    vpos_m = re.search(r'vertical-position=[\'"]([^\'"]+)[\'"]', c)
    vpos = vpos_m.group(1) if vpos_m else 'center (default)'
    
    # check text-max-width-class
    mw_m = re.search(r'text-max-width-class=[\'"]([^\'"]+)[\'"]', c)
    mw = mw_m.group(1) if mw_m else 'default'
    
    print(f"{route:<50} | align: {align:<16} | vpos: {vpos:<16} | mw: {mw}")

