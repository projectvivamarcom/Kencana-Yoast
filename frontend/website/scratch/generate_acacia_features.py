import math
import os
from PIL import Image

def load_acacia_texture():
    # Load extracted texture from GLB
    tex_path = 'frontend/website/scratch/ceiling_texture_extracted.jpg'
    tex = Image.open(tex_path).convert('RGB')
    return tex

def create_acacia_sample(orig_img_path, output_path, angle_deg=0.0, scale=1.0, is_pu=False):
    orig = Image.open(orig_img_path).convert('RGBA')
    w, h = orig.size
    
    tex = load_acacia_texture()
    tw, th = tex.size
    
    # Target wood color in Image 2:
    # Wood pixels average in Image 2: (118, 85, 75)
    # The original images are diffuse renders with average luminance ~ 206
    
    # We want the wood grain to flow along angle_deg
    rad = math.radians(angle_deg)
    cos_a = math.cos(rad)
    sin_a = math.sin(rad)
    
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    orig_pixels = orig.load()
    out_pixels = out.load()
    tex_pixels = tex.load()
    
    for y in range(h):
        for x in range(w):
            r0, g0, b0, a0 = orig_pixels[x, y]
            if a0 < 5:
                continue
            
            lum0 = (0.299 * r0 + 0.587 * g0 + 0.114 * b0)
            
            # Map coordinates rotated by angle_deg
            # Along-panel coordinate u, cross-panel coordinate v
            u = (x * cos_a - y * sin_a) * scale
            v = (x * sin_a + y * cos_a) * scale
            
            # Texture coords
            tx = int(v) % tw
            ty = int(u) % th
            
            tr, tg, tb = tex_pixels[tx, ty]
            
            # Texture in GLB is (102, 70, 60) avg
            # In Image 2, with factor [0.75, 0.50, 0.35] and model-viewer lighting:
            # Average color is (118, 85, 75)
            # Texture variations are relative to texture mean (102, 70, 60)
            tr_factor = tr / 102.0
            tg_factor = tg / 70.0
            tb_factor = tb / 60.0
            
            # Lighting factor from original 3D render (normalized around lum ~ 206)
            light = lum0 / 206.0
            
            # Check if this is PU foam area in ceiling-feature-pu-clean.png
            # In PU image, foam is at x in [840, 940] and y in [440, 520], where lum0 is around 130-170 inside the fold
            is_foam = False
            if is_pu and x > 840 and x < 945 and y > 450 and y < 515 and lum0 < 175:
                is_foam = True
            
            if is_foam:
                # PU foam is polyurethane insulation foam (light cream/foam color or subtle warm gray)
                foam_light = lum0 / 170.0
                fr = int(195 * foam_light)
                fg = int(185 * foam_light)
                fb = int(155 * foam_light)
                out_pixels[x, y] = (min(255, max(0, fr)), min(255, max(0, fg)), min(255, max(0, fb)), a0)
            else:
                # Acacia wood surface
                # Base acacia tone: (118, 85, 75)
                # Modulated by wood grain (tr_factor, tg_factor, tb_factor) and lighting (light)
                r = int(118 * tr_factor * light)
                g = int(85 * tg_factor * light)
                b = int(75 * tb_factor * light)
                
                # Boost warmth and contrast slightly to pop like Image 2
                # Image 2 has rich warm highlights on ridges
                if light > 1.02:
                    highlight_boost = (light - 1.02) * 45
                    r += int(highlight_boost * 1.1)
                    g += int(highlight_boost * 0.8)
                    b += int(highlight_boost * 0.7)
                
                out_pixels[x, y] = (min(255, max(0, r)), min(255, max(0, g)), min(255, max(0, b)), a0)

    out.save(output_path, 'PNG')
    print(f'Generated {output_path}')

if __name__ == '__main__':
    # 1. PU feature: angle ~ -28 degrees, panel extends bottom-left to top-right
    create_acacia_sample(
        'frontend/website/public/assets/img/ceiling-feature-pu-clean.png',
        'frontend/website/scratch/test_ceiling_pu_acacia.png',
        angle_deg=-28.0,
        scale=1.2,
        is_pu=True
    )
    
    # 2. Air pocket feature: panel waves are horizontal, profile view
    create_acacia_sample(
        'frontend/website/public/assets/img/ceiling-feature-air-clean.png',
        'frontend/website/scratch/test_ceiling_air_acacia.png',
        angle_deg=0.0,
        scale=1.5,
        is_pu=False
    )
    
    # 3. Profile feature: panel angled ~ 30 degrees
    create_acacia_sample(
        'frontend/website/public/assets/img/ceiling-feature-profile-clean.png',
        'frontend/website/scratch/test_ceiling_profile_acacia.png',
        angle_deg=30.0,
        scale=1.2,
        is_pu=False
    )
