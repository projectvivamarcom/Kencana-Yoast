import os
from PIL import Image, ImageDraw, ImageFont

artifact_dir = r'C:\Users\KENCANA\.gemini\antigravity\brain\24b7c81a-897d-4057-a5cb-bc309d149bb8'

# Total viewport: 1140 x 430
comp = Image.new('RGB', (1140, 430), (248, 249, 250))
draw = ImageDraw.Draw(comp)

# Left Card
left_x, left_y, left_w, left_h = 10, 15, 640, 400
draw.rounded_rectangle([left_x, left_y, left_x + left_w, left_y + left_h], radius=16, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
c1 = Image.open('frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card1-tampungan.webp').convert('RGB')
c1_thumb = c1.copy()
c1_thumb.thumbnail((620, 320), Image.Resampling.LANCZOS)
comp.paste(c1_thumb, (left_x + (left_w - c1_thumb.width) // 2, left_y + (335 - c1_thumb.height) // 2))
draw.line([left_x, left_y + 340, left_x + left_w, left_y + 340], fill=(241, 245, 249), width=1)
try:
    font_main = ImageFont.truetype('arial.ttf', 15)
    font_small = ImageFont.truetype('arial.ttf', 13)
except:
    font_main = font_small = ImageFont.load_default()
draw.text((left_x + 20, left_y + 358), "Tampungan area atap efisien", fill=(30, 41, 59), font=font_main)

# Right Top Card (c2)
r1_x, r1_y, r1_w, r1_h = 670, 15, 460, 190
draw.rounded_rectangle([r1_x, r1_y, r1_x + r1_w, r1_y + r1_h], radius=14, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
c2 = Image.open('frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card2-sambungan.webp').convert('RGB')
c2_thumb = c2.copy()
c2_thumb.thumbnail((440, 130), Image.Resampling.LANCZOS)
comp.paste(c2_thumb, (r1_x + (r1_w - c2_thumb.width) // 2, r1_y + (140 - c2_thumb.height) // 2))
draw.line([r1_x, r1_y + 145, r1_x + r1_w, r1_y + 145], fill=(241, 245, 249), width=1)
draw.text((r1_x + 16, r1_y + 158), "Sambungan rapat antibocor", fill=(30, 41, 59), font=font_small)

# Right Bottom Card (c3)
r2_x, r2_y, r2_w, r2_h = 670, 225, 460, 190
draw.rounded_rectangle([r2_x, r2_y, r2_x + r2_w, r2_y + r2_h], radius=14, fill=(255, 255, 255), outline=(226, 232, 240), width=1)
c3 = Image.open('frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card3-dayaalir.webp').convert('RGB')
c3_thumb = c3.copy()
c3_thumb.thumbnail((440, 130), Image.Resampling.LANCZOS)
comp.paste(c3_thumb, (r2_x + (r2_w - c3_thumb.width) // 2, r2_y + (140 - c3_thumb.height) // 2))
draw.line([r2_x, r2_y + 145, r2_x + r2_w, r2_y + 145], fill=(241, 245, 249), width=1)
draw.text((r2_x + 16, r2_y + 158), "Daya alir optimal", fill=(30, 41, 59), font=font_small)

out_path = os.path.join(artifact_dir, 'mockup_showcase_kr3_clean.png')
comp.save(out_path, quality=95)
print('Generated:', out_path)
