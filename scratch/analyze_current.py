import os
from PIL import Image

pages = [
  'detail-produk-dekoratif-para-para',
  'produk-sub-page-dekoratif-louvre',
  'detail-produk-struktural-struktural-decking-kf-620',
  'detail-produk-struktural-rangka-plafon-hollow',
  'detail-produk-struktural-atap-nok-genteng',
  'detail-produk-roofingwailing-atap-ecolip',
  'detail-produk-roofing-wailing-aksesoris-nokbulat',
  'detail-produk-roofing-wailing-genteng-genteng-cakra',
  'detail-produk-roofing-wailing-atap-airclad',
  'detail-produk-struktural-atap-nok-spc',
  'detail-produk-struktural-struktural-decking-ecodeck',
  'detail-produk-struktural-rangka-atap-reng',
  'detail-produk-struktural-baja-berat-cnp-baja-hitam'
]

print(f"{'PAGE':<50} | {'TEXT RIGHT':<10} | {'OBJ START':<10} | {'CLEARANCE'}")
print("-" * 85)

for p in pages:
    im = Image.open(f"scratch/{p}_current.png").convert('RGB')
    w, h = im.size
    
    # In each image, the text is at the left (x ~ 130).
    # Find where the text actually ends horizontally by looking at bright/white text pixels in the vertical zone of text (y: 200..450)
    # Background in text zone is sampled near x=20
    bg_sample = im.getpixel((20, 300))
    
    # Scan from x=130 to x=600 to find the rightmost pixel that is white/text:
    text_max_x = 0
    for x in range(130, 650):
        for y in range(200, 480):
            pix = im.getpixel((x, y))
            # Text is white/light
            if pix[0] > 220 and pix[1] > 220 and pix[2] > 220:
                if x > text_max_x:
                    text_max_x = x
                    
    # Scan from the right (or from x=300 to w) to find where the 3D product object starts
    # Sample background color on the far left or top-left
    # Background can be a subtle gradient. Let's check pixel difference from column 30
    obj_min_x = 9999
    for x in range(350, 1000):
        # Sample across multiple y lines in the middle
        diff_count = 0
        total_samples = 0
        for y in range(150, 600, 15):
            p_curr = im.getpixel((x, y))
            p_ref = im.getpixel((30, y))
            # Ignore white text
            if p_curr[0] > 220 and p_curr[1] > 220 and p_curr[2] > 220:
                continue
            diff = max(abs(p_curr[0]-p_ref[0]), abs(p_curr[1]-p_ref[1]), abs(p_curr[2]-p_ref[2]))
            if diff > 25:
                diff_count += 1
            total_samples += 1
        if total_samples > 0 and (diff_count / total_samples) > 0.4:
            obj_min_x = x
            break
            
    clearance = obj_min_x - text_max_x if (obj_min_x < 9999 and text_max_x > 0) else "N/A"
    print(f"{p:<50} | {text_max_x:<10} | {obj_min_x:<10} | {clearance}")

