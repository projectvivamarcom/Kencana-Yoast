import os
from PIL import Image, ImageDraw, ImageFont

artifact_dir = r'C:\Users\KENCANA\.gemini\antigravity\brain\24b7c81a-897d-4057-a5cb-bc309d149bb8'

products = [
    # --- Rangka Plafon ---
    {
        'key': 'hollow',
        'title': 'Hollow Plafon KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/showcase-hollow-menopang-beban.png',
        'c2_img': 'scratch/standard_plafon_decking/showcase-hollow-az100.png',
        'c3_img': 'scratch/standard_plafon_decking/showcase-hollow-tahan-karat.png',
        'c1_title': 'Rangka plafon stabil',
        'c2_title': 'Lapisan pelindung optimal',
        'c3_title': 'Profil presisi tahan karat',
        'out_name': 'mockup_showcase_hollow_plafon.png'
    },
    {
        'key': 'furing',
        'title': 'Furing System KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/showcase-furing-suspensi-klip.png',
        'c2_img': 'scratch/standard_plafon_decking/showcase-furing-profil.png',
        'c3_img': 'scratch/standard_plafon_decking/showcase-furing-bracket.png',
        'c1_title': 'Hanger pengikat kuat',
        'c2_title': 'Furing presisi',
        'c3_title': 'Braket L yang kokoh',
        'out_name': 'mockup_showcase_furing_system.png'
    },
    {
        'key': 'wall-angle',
        'title': 'Wall Angle KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/showcase-wall-angle-presisi.png',
        'c2_img': 'scratch/standard_plafon_decking/showcase-wall-angle-tahan-korosi.png',
        'c3_img': 'scratch/standard_plafon_decking/showcase-wall-angle-rapi.png',
        'c1_title': 'Siku L presisi 90°',
        'c2_title': 'Penopang rangka kuat',
        'c3_title': 'Sudut dinding lebih rapi',
        'out_name': 'mockup_showcase_wall_angle.png'
    },
    {
        'key': 'shadow-line',
        'title': 'Shadow Line KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/part-shadow-line-efek.png',
        'c2_img': 'scratch/standard_plafon_decking/part-shadow-line-anti-retak.png',
        'c3_img': 'scratch/standard_plafon_decking/part-shadow-line-zinium.png',
        'c1_title': 'Efek bayangan modern',
        'c2_title': 'Perlindungan sudut presisi',
        'c3_title': 'Pemasangan lebih praktis',
        'out_name': 'mockup_showcase_shadow_line.png'
    },
    # --- Struktural Decking ---
    {
        'key': 'ecodeck',
        'title': 'Ecodeck Floordeck KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/showcase-ecodeck-sirip-pengaku.png',
        'c2_img': 'scratch/standard_plafon_decking/showcase-ecodeck-plat-zinium.png',
        'c3_img': 'scratch/standard_plafon_decking/showcase-ecodeck-sambungan-overlap.png',
        'c1_title': 'Ikatan beton kuat',
        'c2_title': 'Pengecoran lebih praktis',
        'c3_title': 'Sambungan mencegah kebocoran',
        'out_name': 'mockup_showcase_ecodeck.png'
    },
    {
        'key': 'ecodeck-nt',
        'title': 'Ecodeck NT Floordeck KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/showcase-ecodeck-nt-rigid.png',
        'c2_img': 'scratch/standard_plafon_decking/showcase-ecodeck-nt-praktis.png',
        'c3_img': 'scratch/standard_plafon_decking/showcase-ecodeck-nt-sambungan-overlap.png',
        'c1_title': 'Ikatan beton kokoh',
        'c2_title': 'Proses cor lebih cepat',
        'c3_title': 'Sambungan mencegah kebocoran',
        'out_name': 'mockup_showcase_ecodeck_nt.png'
    },
    {
        'key': 'kf-620',
        'title': 'KF 620 Floordeck KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/showcase-kf620-sirip-pengaku.png',
        'c2_img': 'scratch/standard_plafon_decking/showcase-kf620-hemat-beton.png',
        'c3_img': 'scratch/standard_plafon_decking/showcase-kf620-sambungan-overlap.png',
        'c1_title': 'Sirip pengunci kuat',
        'c2_title': 'Kapasitas cor lebih besar',
        'c3_title': 'Pemasangan lebih praktis',
        'out_name': 'mockup_showcase_kf_620.png'
    },
    {
        'key': 'end-stop',
        'title': 'End Stop Floordeck KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/showcase-endstop-mencegah-luberan.png',
        'c2_img': 'scratch/standard_plafon_decking/showcase-endstop-hasil-pengecoran.png',
        'c3_img': 'scratch/standard_plafon_decking/showcase-endstop-material-zinium.png',
        'c1_title': 'Ikatan Beton Lebih Kuat',
        'c2_title': 'Pemasangan Lebih Praktis',
        'c3_title': 'Tahan Karat',
        'out_name': 'mockup_showcase_end_stop.png'
    },
    {
        'key': 'wire-mesh',
        'title': 'Wire Mesh KENCANA',
        'c1_img': 'scratch/standard_plafon_decking/wiremesh-3d.png',
        'c2_img': 'scratch/standard_plafon_decking/wiremesh-detail-las-presisi.png',
        'c3_img': 'scratch/standard_plafon_decking/wiremesh-lembaran-siap-pasang.png',
        'c1_title': 'Menggunakan kekuatan baja tinggi',
        'c2_title': 'Jarak anyaman seragam',
        'c3_title': 'Pemasangan lebih cepat',
        'out_name': 'mockup_showcase_wire_mesh.png'
    }
]

def render_mockup(p_cfg):
    comp = Image.new('RGB', (1140, 430), (248, 249, 250))
    draw = ImageDraw.Draw(comp)

    # 1. Left Card (7 cols)
    left_x, left_y, left_w, left_h = 10, 15, 640, 400
    draw.rounded_rectangle([left_x, left_y, left_x + left_w, left_y + left_h], radius=16, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    c1 = Image.open(p_cfg['c1_img']).convert('RGB')
    c1_thumb = c1.copy()
    c1_thumb.thumbnail((620, 320), Image.Resampling.LANCZOS)
    comp.paste(c1_thumb, (left_x + (left_w - c1_thumb.width) // 2, left_y + (335 - c1_thumb.height) // 2))
    draw.line([left_x, left_y + 340, left_x + left_w, left_y + 340], fill=(241, 245, 249), width=1)
    
    try:
        font_main = ImageFont.truetype('arial.ttf', 15)
        font_small = ImageFont.truetype('arial.ttf', 13)
    except:
        font_main = font_small = ImageFont.load_default()
        
    draw.text((left_x + 20, left_y + 358), p_cfg['c1_title'], fill=(30, 41, 59), font=font_main)

    # 2. Right Top Card (c2)
    r1_x, r1_y, r1_w, r1_h = 670, 15, 460, 190
    draw.rounded_rectangle([r1_x, r1_y, r1_x + r1_w, r1_h + r1_y], radius=14, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    c2 = Image.open(p_cfg['c2_img']).convert('RGB')
    c2_thumb = c2.copy()
    c2_thumb.thumbnail((440, 130), Image.Resampling.LANCZOS)
    comp.paste(c2_thumb, (r1_x + (r1_w - c2_thumb.width) // 2, r1_y + (140 - c2_thumb.height) // 2))
    draw.line([r1_x, r1_y + 145, r1_x + r1_w, r1_y + 145], fill=(241, 245, 249), width=1)
    draw.text((r1_x + 16, r1_y + 158), p_cfg['c2_title'], fill=(30, 41, 59), font=font_small)

    # 3. Right Bottom Card (c3)
    r2_x, r2_y, r2_w, r2_h = 670, 225, 460, 190
    draw.rounded_rectangle([r2_x, r2_y, r2_x + r2_w, r2_h + r2_y], radius=14, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    c3 = Image.open(p_cfg['c3_img']).convert('RGB')
    c3_thumb = c3.copy()
    c3_thumb.thumbnail((440, 130), Image.Resampling.LANCZOS)
    comp.paste(c3_thumb, (r2_x + (r2_w - c3_thumb.width) // 2, r2_y + (140 - c3_thumb.height) // 2))
    draw.line([r2_x, r2_y + 145, r2_x + r2_w, r2_y + 145], fill=(241, 245, 249), width=1)
    draw.text((r2_x + 16, r2_y + 158), p_cfg['c3_title'], fill=(30, 41, 59), font=font_small)

    out_path = os.path.join(artifact_dir, p_cfg['out_name'])
    comp.save(out_path, quality=95)
    print(f'Generated: {out_path}')

for p in products:
    render_mockup(p)
