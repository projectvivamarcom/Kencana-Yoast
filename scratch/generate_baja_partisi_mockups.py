import os
from PIL import Image, ImageDraw, ImageFont

artifact_dir = r'C:\Users\KENCANA\.gemini\antigravity\brain\24b7c81a-897d-4057-a5cb-bc309d149bb8'

products = [
    {
        'key': 'kanalum',
        'title': 'Kanalum (Kanal C Baja Berat)',
        'c1_img': 'scratch/standard_baja_partisi/showcase-kanalum-kokoh.png',
        'c2_img': 'scratch/standard_baja_partisi/showcase-kanalum-az100.png',
        'c3_img': 'scratch/standard_baja_partisi/showcase-kanalum-tahan-karat.png',
        'c1_title': 'Struktur lebih kokoh',
        'c2_title': 'Profil yang presisi',
        'c3_title': 'Tahan karat tanpa cat',
        'out_name': 'mockup_showcase_kanalum.png'
    },
    {
        'key': 'cnp-baja',
        'title': 'CNP Baja Hitam',
        'c1_img': 'scratch/standard_baja_partisi/showcase-cnp-baja-lubang-trekstang.png',
        'c2_img': 'scratch/standard_baja_partisi/showcase-cnp-baja-beban-berat.png',
        'c3_img': 'scratch/standard_baja_partisi/showcase-cnp-baja-profil-c.png',
        'c1_title': 'Detail profil presisi',
        'c2_title': 'Kokoh dan tahan tekan',
        'c3_title': 'Daya dukung tinggi',
        'out_name': 'mockup_showcase_cnp_baja_hitam.png'
    },
    {
        'key': 'metal-stud',
        'title': 'Metal Stud (Rangka Partisi Vertikal)',
        'c1_img': 'scratch/standard_baja_partisi/part-metal-stud-tahanapi.png',
        'c2_img': 'scratch/standard_baja_partisi/part-metal-stud-jalurkabel.png',
        'c3_img': 'scratch/standard_baja_partisi/part-metal-stud-ringan.png',
        'c1_title': 'Profil presisi',
        'c2_title': 'Dilengkapi jalur utilitas',
        'c3_title': 'Ringan dan kokoh',
        'out_name': 'mockup_showcase_metal_stud.png'
    },
    {
        'key': 'u-runner',
        'title': 'U-Runner (Rangka Partisi Horizontal)',
        'c1_img': 'scratch/standard_baja_partisi/part-u-runner-dudukan.png',
        'c2_img': 'scratch/standard_baja_partisi/part-u-runner-tahanapi.png',
        'c3_img': 'scratch/standard_baja_partisi/part-u-runner-ringan.png',
        'c1_title': 'Dudukan tiang kokoh',
        'c2_title': 'Profil U presisi',
        'c3_title': 'Ringan dan praktis',
        'out_name': 'mockup_showcase_u_runner.png'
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
    draw.rounded_rectangle([r1_x, r1_y, r1_x + r1_w, r1_y + r1_h], radius=14, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    c2 = Image.open(p_cfg['c2_img']).convert('RGB')
    c2_thumb = c2.copy()
    c2_thumb.thumbnail((440, 130), Image.Resampling.LANCZOS)
    comp.paste(c2_thumb, (r1_x + (r1_w - c2_thumb.width) // 2, r1_y + (140 - c2_thumb.height) // 2))
    draw.line([r1_x, r1_y + 145, r1_x + r1_w, r1_y + 145], fill=(241, 245, 249), width=1)
    draw.text((r1_x + 16, r1_y + 158), p_cfg['c2_title'], fill=(30, 41, 59), font=font_small)

    # 3. Right Bottom Card (c3)
    r2_x, r2_y, r2_w, r2_h = 670, 225, 460, 190
    draw.rounded_rectangle([r2_x, r2_y, r2_x + r2_w, r2_y + r2_h], radius=14, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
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
