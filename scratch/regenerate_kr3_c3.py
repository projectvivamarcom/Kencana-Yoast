from PIL import Image, ImageDraw

im = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')
c3 = im.crop((1088, 419, 1088 + 832, 419 + 390))

# Clean out text area (X=0..320, Y=260..350)
c3_clean = c3.copy()
draw = ImageDraw.Draw(c3_clean)
draw.rectangle([0, 260, 320, 390], fill=(255, 255, 255))

# Crop the full render:
render3 = c3_clean.crop((101, 67, 796, 293))

canvas3 = Image.new('RGB', (800, 360), (255, 255, 255))
scale3 = 740 / render3.width
w3 = 740
h3 = int(render3.height * scale3)
r3_res = render3.resize((w3, h3), Image.Resampling.LANCZOS)
canvas3.paste(r3_res, ((800 - w3) // 2, (360 - h3) // 2), r3_res if r3_res.mode == 'RGBA' else None)
canvas3.save('frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card3-dayaalir.webp', quality=95)

print('Regenerated kr3-showcase-card3-dayaalir.webp cleanly!')
