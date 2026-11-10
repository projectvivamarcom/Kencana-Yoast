from PIL import Image

im = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')

# Card 1: 912 x 160
c1 = im.crop((0, 0, 1042, 809))
render1 = c1.crop((73, 309, 985, 469))
canvas1 = Image.new('RGB', (1000, 560), (255, 255, 255))
scale1 = 920 / render1.width
w1 = 920
h1 = int(render1.height * scale1)
r1_res = render1.resize((w1, h1), Image.Resampling.LANCZOS)
canvas1.paste(r1_res, ((1000 - w1) // 2, (560 - h1) // 2), r1_res if r1_res.mode == 'RGBA' else None)
canvas1.save('frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card1-tampungan.webp', quality=95)

# Card 2: 473 x 204
c2 = im.crop((1088, 0, 1088 + 832, 390))
render2 = c2.crop((0, 115, 473, 319))
canvas2 = Image.new('RGB', (800, 360), (255, 255, 255))
scale2 = 280 / render2.height
h2 = 280
w2 = int(render2.width * scale2)
r2_res = render2.resize((w2, h2), Image.Resampling.LANCZOS)
canvas2.paste(r2_res, ((800 - w2) // 2, (360 - h2) // 2), r2_res if r2_res.mode == 'RGBA' else None)
canvas2.save('frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card2-sambungan.webp', quality=95)

# Card 3: 695 x 226
c3 = im.crop((1088, 419, 1088 + 832, 419 + 390))
render3 = c3.crop((101, 67, 796, 293))
canvas3 = Image.new('RGB', (800, 360), (255, 255, 255))
scale3 = 740 / render3.width
w3 = 740
h3 = int(render3.height * scale3)
r3_res = render3.resize((w3, h3), Image.Resampling.LANCZOS)
canvas3.paste(r3_res, ((800 - w3) // 2, (360 - h3) // 2), r3_res if r3_res.mode == 'RGBA' else None)
canvas3.save('frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card3-dayaalir.webp', quality=95)

print('Generated clean KR-3 showcase cards')
