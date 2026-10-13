import os
from PIL import Image, ImageOps, ImageFilter

def create_shadow_line_showcase():
    user_dir = r"C:/Users/KENCANA/.gemini/antigravity/brain/d90f3623-48a3-4a89-b68b-daa184c3a416/.user_uploaded"
    p_img2 = os.path.join(user_dir, "media_1791858551252_1766c98d.png")
    p_img3 = os.path.join(user_dir, "media_1791858551253_9901f1fe.png")
    
    out_dir = r"c:\Kencana-Yoast\frontend\website\public\assets\struktural"
    os.makedirs(out_dir, exist_ok=True)
    
    im2 = Image.open(p_img2).convert('RGBA')
    im3 = Image.open(p_img3).convert('RGBA')
    
    # -------------------------------------------------------------------------
    # 1. Card 1: part-shadow-line-efek (Large card left: Efek Shadow Line 10x10 mm)
    # Full perspective view of Shadow Line
    # -------------------------------------------------------------------------
    bbox3 = im3.split()[-1].getbbox()
    crop3 = im3.crop(bbox3)
    
    # Target size: 840 x 520
    w_target1, h_target1 = 840, 520
    canvas1 = Image.new('RGBA', (w_target1, h_target1), (0, 0, 0, 0))
    
    scale1 = min(760 / crop3.width, 450 / crop3.height)
    new_w1 = int(crop3.width * scale1)
    new_h1 = int(crop3.height * scale1)
    resized1 = crop3.resize((new_w1, new_h1), Image.Resampling.LANCZOS)
    
    x1 = (w_target1 - new_w1) // 2
    y1 = (h_target1 - new_h1) // 2
    canvas1.paste(resized1, (x1, y1), resized1)
    
    path_card1_png = os.path.join(out_dir, 'part-shadow-line-efek.png')
    path_card1_webp = os.path.join(out_dir, 'part-shadow-line-efek.webp')
    canvas1.save(path_card1_png, 'PNG', optimize=True)
    canvas1.save(path_card1_webp, 'WEBP', quality=95)
    print(f"Saved {path_card1_png} ({canvas1.size})")

    # Also update card-clean-shadow-line.png so any other references stay consistent
    path_clean_png = os.path.join(out_dir, 'card-clean-shadow-line.png')
    path_clean_webp = os.path.join(out_dir, 'card-clean-shadow-line.webp')
    canvas1.save(path_clean_png, 'PNG', optimize=True)
    canvas1.save(path_clean_webp, 'WEBP', quality=95)

    # -------------------------------------------------------------------------
    # 2. Card 2: part-shadow-line-anti-retak (Top right card: Mencegah Retak Rambut)
    # Close-up macro on the perforated holes & Z-recess
    # -------------------------------------------------------------------------
    bbox2 = im2.split()[-1].getbbox()
    crop2 = im2.crop(bbox2)
    
    # Target size: 520 x 360
    w_target2, h_target2 = 520, 360
    canvas2 = Image.new('RGBA', (w_target2, h_target2), (0, 0, 0, 0))
    
    scale2 = min(450 / crop2.width, 310 / crop2.height)
    new_w2 = int(crop2.width * scale2)
    new_h2 = int(crop2.height * scale2)
    resized2 = crop2.resize((new_w2, new_h2), Image.Resampling.LANCZOS)
    
    x2 = (w_target2 - new_w2) // 2
    y2 = (h_target2 - new_h2) // 2
    canvas2.paste(resized2, (x2, y2), resized2)
    
    path_card2_png = os.path.join(out_dir, 'part-shadow-line-anti-retak.png')
    path_card2_webp = os.path.join(out_dir, 'part-shadow-line-anti-retak.webp')
    canvas2.save(path_card2_png, 'PNG', optimize=True)
    canvas2.save(path_card2_webp, 'WEBP', quality=95)
    print(f"Saved {path_card2_png} ({canvas2.size})")

    # -------------------------------------------------------------------------
    # 3. Card 3: part-shadow-line-zinium (Bottom right card: Lapisan Baja Zinium G550)
    # Cross-section & end profile highlighting the Zinium G550 steel structure
    # -------------------------------------------------------------------------
    # We create a focused view showing the steel cross section and Z profile
    # Let's crop the front end profile from crop2
    w2, h2 = crop2.size
    crop3_front = crop2.crop((0, int(h2 * 0.25), int(w2 * 0.82), h2))
    bbox_front = crop3_front.split()[-1].getbbox()
    if bbox_front:
        crop3_front = crop3_front.crop(bbox_front)
        
    w_target3, h_target3 = 520, 360
    canvas3 = Image.new('RGBA', (w_target3, h_target3), (0, 0, 0, 0))
    
    scale3 = min(460 / crop3_front.width, 310 / crop3_front.height)
    new_w3 = int(crop3_front.width * scale3)
    new_h3 = int(crop3_front.height * scale3)
    resized3 = crop3_front.resize((new_w3, new_h3), Image.Resampling.LANCZOS)
    
    x3 = (w_target3 - new_w3) // 2
    y3 = (h_target3 - new_h3) // 2
    canvas3.paste(resized3, (x3, y3), resized3)
    
    path_card3_png = os.path.join(out_dir, 'part-shadow-line-zinium.png')
    path_card3_webp = os.path.join(out_dir, 'part-shadow-line-zinium.webp')
    canvas3.save(path_card3_png, 'PNG', optimize=True)
    canvas3.save(path_card3_webp, 'WEBP', quality=95)
    print(f"Saved {path_card3_png} ({canvas3.size})")

if __name__ == '__main__':
    create_shadow_line_showcase()
