import os
import shutil
from PIL import Image, ImageFilter, ImageEnhance

BACKUP_DIR = 'c:/Kencana-Yoast/frontend/website/scratch/image_backups'
os.makedirs(BACKUP_DIR, exist_ok=True)

def upscale_image(src_path, scale_factor=2.0, target_size=None, sharpness=130, contrast=1.04):
    if not os.path.exists(src_path):
        print(f"[SKIP] Not found: {src_path}")
        return False
    
    try:
        # Create backup if not already backed up
        rel_path = os.path.relpath(src_path, 'c:/Kencana-Yoast/frontend/website/public')
        backup_path = os.path.join(BACKUP_DIR, rel_path)
        os.makedirs(os.path.dirname(backup_path), exist_ok=True)
        if not os.path.exists(backup_path):
            shutil.copy2(src_path, backup_path)
        
        with Image.open(src_path) as im:
            orig_size = im.size
            orig_mode = im.mode
            fmt = im.format or os.path.splitext(src_path)[1].lstrip('.').upper()
            if fmt == 'JPG':
                fmt = 'JPEG'
            
            if target_size:
                new_w, new_h = target_size
            else:
                new_w = int(orig_size[0] * scale_factor)
                new_h = int(orig_size[1] * scale_factor)
            
            # Lanczos Resampling
            upscaled = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
            
            # Process Alpha vs RGB
            if orig_mode == 'RGBA':
                r, g, b, a = upscaled.split()
                rgb = Image.merge('RGB', (r, g, b))
                # Unsharp mask on color channels
                sharpened = rgb.filter(ImageFilter.UnsharpMask(radius=2, percent=sharpness, threshold=2))
                if contrast != 1.0:
                    sharpened = ImageEnhance.Contrast(sharpened).enhance(contrast)
                r_s, g_s, b_s = sharpened.split()
                result = Image.merge('RGBA', (r_s, g_s, b_s, a))
            elif orig_mode in ('RGB', 'L'):
                sharpened = upscaled.filter(ImageFilter.UnsharpMask(radius=2, percent=sharpness, threshold=2))
                if contrast != 1.0:
                    result = ImageEnhance.Contrast(sharpened).enhance(contrast)
                else:
                    result = sharpened
            else:
                converted = upscaled.convert('RGBA')
                r, g, b, a = converted.split()
                rgb = Image.merge('RGB', (r, g, b))
                sharpened = rgb.filter(ImageFilter.UnsharpMask(radius=2, percent=sharpness, threshold=2))
                r_s, g_s, b_s = sharpened.split()
                result = Image.merge('RGBA', (r_s, g_s, b_s, a))
            
            # Save based on format
            ext = os.path.splitext(src_path)[1].lower()
            if ext == '.webp':
                result.save(src_path, 'WEBP', quality=95, method=6)
            elif ext == '.png':
                result.save(src_path, 'PNG', optimize=True)
            elif ext in ('.jpg', '.jpeg'):
                result.convert('RGB').save(src_path, 'JPEG', quality=95, subsampling=0)
            else:
                result.save(src_path)
            
            print(f"[OK] {os.path.basename(src_path)}: {orig_size} -> {result.size}")
            return True
    except Exception as e:
        print(f"[ERROR] {src_path}: {e}")
        return False

# 1. Hero & Company Profile
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/Group-48096996.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/assets/img/Group-48096996.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/images/banners/Group-48096996.png', scale_factor=2.0)

# Replace visi.webp with high-res visi.jpeg upgraded to 2400px
visi_jpg = 'c:/Kencana-Yoast/frontend/website/public/assets/img/visi.jpeg'
visi_webp = 'c:/Kencana-Yoast/frontend/website/public/assets/img/visi.webp'
if os.path.exists(visi_jpg):
    try:
        with Image.open(visi_jpg) as im:
            # 1600x1066 -> upscale to 2400x1600
            upscaled = im.resize((2400, 1600), Image.Resampling.LANCZOS)
            sharpened = upscaled.filter(ImageFilter.UnsharpMask(radius=2, percent=125, threshold=2))
            sharpened.save(visi_webp, 'WEBP', quality=95, method=6)
            print(f"[OK] visi.webp upgraded from visi.jpeg: {im.size} -> (2400, 1600)")
    except Exception as e:
        print(f"[ERROR] visi upgrade: {e}")

# Sertifikat
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/sertif1.webp', scale_factor=2.0, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/sertif2.webp', scale_factor=2.0, sharpness=140)

# Hero Berita
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/hero-berita.webp', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/hero-berita.jpg', scale_factor=2.0)

# Kalkulator
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/kalkulator/furing.webp', scale_factor=3.0, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/kalkulator/louvre.webp', scale_factor=3.0, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/kalkulator/para-para.webp', scale_factor=2.5, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/kalkulator/rangka-atap.webp', scale_factor=2.5, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/kalkulator/penutup-atap.webp', scale_factor=2.0, sharpness=140)

# Homepage Product Cards
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/home/ceiling.png', scale_factor=3.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/home/genteng-clean.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/home/upvc-clean.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/home/decking-clean.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/home/pendukung-clean.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/home/genteng.png', scale_factor=3.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/home/rangkaatap.png', scale_factor=3.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/home/upvc.png', scale_factor=2.5)

# Product Catalog Categories
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/produk/cat-dekoratif.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/produk/cat-pendukung.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/produk/app-whatsapp.png', scale_factor=2.5)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/produk/app-5-1.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/produk/app-gutter.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/produk/app-pintu.png', scale_factor=2.0)

# Homepage Floating Talang
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/homepage/1.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/homepage/2.png', scale_factor=3.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/homepage/3.png', scale_factor=4.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/homepage/4.png', scale_factor=2.5)

# Piala Penghargaan
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/piala-1.png', scale_factor=2.5, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/piala-2.png', scale_factor=2.5, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/piala-3.png', scale_factor=2.5, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/piala-4.png', scale_factor=2.5, sharpness=140)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/piala-5.png', scale_factor=2.5, sharpness=140)

# Footer & Banners
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/Group-48096872.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/assets/img/tpp.png', scale_factor=2.0)
upscale_image('c:/Kencana-Yoast/frontend/website/public/images/general/banner-membangun-negeri.png', scale_factor=2.0)

print("\nAll batch upscaling completed!")

