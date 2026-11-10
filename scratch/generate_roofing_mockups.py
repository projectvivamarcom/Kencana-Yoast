import os
from PIL import Image, ImageDraw, ImageFont

artifact_dir = r'C:\Users\KENCANA\.gemini\antigravity\brain\24b7c81a-897d-4057-a5cb-bc309d149bb8'

def render_showcase_mockup(product_name, c1_title, c2_title, c3_title, c1_file, c2_file, c3_file, out_name):
    # Total viewport: 1140 x 440
    # Background: #F8F9FA
    comp = Image.new('RGB', (1140, 430), (248, 249, 250))
    draw = ImageDraw.Draw(comp)
    
    # Left Card: width 645, height 400 at (0, 15)
    # Right Card 1: width 475, height 192 at (665, 15)
    # Right Card 2: width 475, height 192 at (665, 223)

    # 1. Left Card
    left_x, left_y, left_w, left_h = 10, 15, 640, 400
    # Rounded rect background
    draw.rounded_rectangle([left_x, left_y, left_x + left_w, left_y + left_h], radius=16, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    # Left image area: 638 x 335
    c1 = Image.open(c1_file).convert('RGB')
    c1_thumb = c1.copy()
    c1_thumb.thumbnail((620, 320), Image.Resampling.LANCZOS)
    img_x = left_x + (left_w - c1_thumb.width) // 2
    img_y = left_y + (335 - c1_thumb.height) // 2
    comp.paste(c1_thumb, (img_x, img_y))
    # Border line above footer
    draw.line([left_x, left_y + 340, left_x + left_w, left_y + 340], fill=(241, 245, 249), width=1)
    # Footer text
    try:
        font_main = ImageFont.truetype('arial.ttf', 15)
        font_small = ImageFont.truetype('arial.ttf', 13)
        font_badge = ImageFont.truetype('arialbd.ttf', 11)
    except:
        font_main = font_small = font_badge = ImageFont.load_default()
    draw.text((left_x + 20, left_y + 358), c1_title, fill=(30, 41, 59), font=font_main)
    draw.text((left_x + left_w - 40, left_y + 358), "🔍", fill=(148, 163, 184), font=font_small)

    # 2. Right Top Card (c2)
    r1_x, r1_y, r1_w, r1_h = 670, 15, 460, 190
    draw.rounded_rectangle([r1_x, r1_y, r1_x + r1_w, r1_y + r1_h], radius=14, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    c2 = Image.open(c2_file).convert('RGB')
    c2_thumb = c2.copy()
    c2_thumb.thumbnail((440, 130), Image.Resampling.LANCZOS)
    img2_x = r1_x + (r1_w - c2_thumb.width) // 2
    img2_y = r1_y + (140 - c2_thumb.height) // 2
    comp.paste(c2_thumb, (img2_x, img2_y))
    draw.line([r1_x, r1_y + 145, r1_x + r1_w, r1_y + 145], fill=(241, 245, 249), width=1)
    draw.text((r1_x + 16, r1_y + 158), c2_title, fill=(30, 41, 59), font=font_small)
    draw.text((r1_x + r1_w - 35, r1_y + 158), "🔍", fill=(148, 163, 184), font=font_small)

    # 3. Right Bottom Card (c3)
    r2_x, r2_y, r2_w, r2_h = 670, 225, 460, 190
    draw.rounded_rectangle([r2_x, r2_y, r2_x + r2_w, r2_y + r2_h], radius=14, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
    c3 = Image.open(c3_file).convert('RGB')
    c3_thumb = c3.copy()
    c3_thumb.thumbnail((440, 130), Image.Resampling.LANCZOS)
    img3_x = r2_x + (r2_w - c3_thumb.width) // 2
    img3_y = r2_y + (140 - c3_thumb.height) // 2
    comp.paste(c3_thumb, (img3_x, img3_y))
    draw.line([r2_x, r2_y + 145, r2_x + r2_w, r2_y + 145], fill=(241, 245, 249), width=1)
    draw.text((r2_x + 16, r2_y + 158), c3_title, fill=(30, 41, 59), font=font_small)
    draw.text((r2_x + r2_w - 35, r2_y + 158), "🔍", fill=(148, 163, 184), font=font_small)

    out_path = os.path.join(artifact_dir, out_name)
    comp.save(out_path, quality=95)
    print(f'Generated mockup: {out_path}')

# 1. KR-5 750
render_showcase_mockup(
    'KR-5 750',
    'Tampungan area atap efisien',
    'Sambungan rapat antibocor',
    'Daya alir optimal',
    'frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card1-tampungan.webp',
    'frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card2-sambungan.webp',
    'frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card3-dayaalir.webp',
    'mockup_showcase_kr5.png'
)

# 2. KR-3 760
render_showcase_mockup(
    'KR-3 760',
    'Tampungan area atap efisien',
    'Sambungan rapat antibocor',
    'Daya alir optimal',
    'frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card1-tampungan.webp',
    'frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card2-sambungan.webp',
    'frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card3-dayaalir.webp',
    'mockup_showcase_kr3.png'
)

# 3. Ecosnap
render_showcase_mockup(
    'Ecosnap',
    'Tampungan area atap efisien',
    'Sambungan rapat antibocor',
    'Pengikat kuat dan ketahanan tinggi',
    'frontend/website/public/assets/roofing-walling/atap/ecosnap-showcase-card1.webp',
    'frontend/website/public/assets/roofing-walling/atap/ecosnap-showcase-card2.webp',
    'frontend/website/public/assets/roofing-walling/atap/ecosnap-showcase-card3.webp',
    'mockup_showcase_ecosnap.png'
)

# 4. Ecospan
render_showcase_mockup(
    'Ecospan',
    'Tampungan area atap efisien',
    'Sambungan rapat antibocor',
    'Pengikat kuat dan ketahanan tinggi',
    'frontend/website/public/assets/roofing-walling/atap/ecospan-showcase-card1.webp',
    'frontend/website/public/assets/roofing-walling/atap/ecospan-showcase-card2.webp',
    'frontend/website/public/assets/roofing-walling/atap/ecospan-showcase-card3.webp',
    'mockup_showcase_ecospan.png'
)

# 5. Trimlock
render_showcase_mockup(
    'Trimlock',
    'Tampungan area atap lebih luas',
    'Pengikat kuat dan ketahanan tinggi',
    'Daya alir optimal',
    'frontend/website/public/assets/roofing-walling/atap/trimlock-showcase-card1.webp',
    'frontend/website/public/assets/roofing-walling/atap/trimlock-showcase-card2.webp',
    'frontend/website/public/assets/roofing-walling/atap/trimlock-showcase-card3.webp',
    'mockup_showcase_trimlock.png'
)
