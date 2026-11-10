from PIL import Image, ImageDraw

c1 = Image.open('frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card1-tampungan.webp')
c2 = Image.open('frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card2-sambungan.webp')
c3 = Image.open('frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card3-dayaalir.webp')

grid_w, grid_h = 1140, 400
mockup = Image.new('RGB', (grid_w, grid_h), (248, 249, 250))

# Left Card: 650 x 400, container 650 x 345
lw, lh = 650, 400
left_card = Image.new('RGB', (lw, lh), (255, 255, 255))
# fit: cover fills (lw, 345)
scale1 = max(lw / c1.width, 345 / c1.height)
w1, h1 = int(c1.width * scale1), int(c1.height * scale1)
c1_res = c1.resize((w1, h1), Image.Resampling.LANCZOS)
x0 = (w1 - lw) // 2
y0 = (h1 - 345) // 2
c1_crop = c1_res.crop((x0, y0, x0 + lw, y0 + 345))
left_card.paste(c1_crop, (0, 0))
dl = ImageDraw.Draw(left_card)
dl.line([(0, 345), (lw, 345)], fill=(241, 245, 249), width=1)
dl.text((25, 362), 'Tampungan area atap efisien', fill=(30, 41, 59))

# Right Top Card (Card 2): 460 x 192, inner 460 x 144
rw, rh = 460, 192
r1_card = Image.new('RGB', (rw, rh), (255, 255, 255))
scale2 = max(rw / c2.width, 144 / c2.height)
w2, h2 = int(c2.width * scale2), int(c2.height * scale2)
c2_res = c2.resize((w2, h2), Image.Resampling.LANCZOS)
x1 = (w2 - rw) // 2
y1 = (h2 - 144) // 2
c2_crop = c2_res.crop((x1, y1, x1 + rw, y1 + 144))
r1_card.paste(c2_crop, (0, 0))
dr1 = ImageDraw.Draw(r1_card)
dr1.line([(0, 144), (rw, 144)], fill=(241, 245, 249), width=1)
dr1.text((20, 158), 'Sambungan rapat antibocor', fill=(30, 41, 59))

# Right Bottom Card (Card 3): 460 x 192, inner 460 x 144
r2_card = Image.new('RGB', (rw, rh), (255, 255, 255))
scale3 = max(rw / c3.width, 144 / c3.height)
w3, h3 = int(c3.width * scale3), int(c3.height * scale3)
c3_res = c3.resize((w3, h3), Image.Resampling.LANCZOS)
x2 = (w3 - rw) // 2
y2 = (h3 - 144) // 2
c3_crop = c3_res.crop((x2, y2, x2 + rw, y2 + 144))
r2_card.paste(c3_crop, (0, 0))
dr2 = ImageDraw.Draw(r2_card)
dr2.line([(0, 144), (rw, 144)], fill=(241, 245, 249), width=1)
dr2.text((20, 158), 'Daya alir optimal', fill=(30, 41, 59))

mockup.paste(left_card, (0, 0))
mockup.paste(r1_card, (680, 0))
mockup.paste(r2_card, (680, 208))

mockup.save('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/mockup_atap_kr5_new.png')
print('Saved mockup_atap_kr5_new.png')
