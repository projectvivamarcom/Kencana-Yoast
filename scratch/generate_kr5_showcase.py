from PIL import Image
import numpy as np

# Load detil-produk-kr5
im = Image.open('frontend/website/public/assets/img/detil-produk-kr5.webp')

# Card 1: Component 1 (1042 x 809)
c1 = im.crop((0, 0, 1042, 809))
# Render is X: 81 to 960, Y: 263 to 451 (879 x 188)
render1 = c1.crop((81, 263, 960, 451))
# Compose Card 1 for 7-col container (target ratio ~16:9 or 800x450 / 800x360)
# We want it to look full, not a thin strip.
# Let's scale render1 so it has great presence:
# If canvas is 1000 x 560:
canvas1 = Image.new('RGB', (1000, 560), (255, 255, 255))
# Scale render1 to width 920: scale = 920/879 = 1.046 -> height = 197
scale1 = 920 / render1.width
w1 = 920
h1 = int(render1.height * scale1)
r1_res = render1.resize((w1, h1), Image.Resampling.LANCZOS)
canvas1.paste(r1_res, ((1000 - w1) // 2, (560 - h1) // 2), r1_res if r1_res.mode == 'RGBA' else None)
canvas1.save('frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card1-tampungan.webp', quality=95)

# Card 2: Component 2 (832 x 390)
c2 = im.crop((1088, 0, 1088 + 832, 390))
# Render is X: 0 to 473, Y: 142 to 316 (473 x 174)
render2 = c2.crop((0, 142, 473, 316))
# For 5-col container (target 800 x 360):
canvas2 = Image.new('RGB', (800, 360), (255, 255, 255))
# Center render2: scale to height 280 -> scale = 280/174 = 1.609 -> width = 473 * 1.609 = 761
scale2 = 280 / render2.height
h2 = 280
w2 = int(render2.width * scale2)
r2_res = render2.resize((w2, h2), Image.Resampling.LANCZOS)
canvas2.paste(r2_res, ((800 - w2) // 2, (360 - h2) // 2), r2_res if r2_res.mode == 'RGBA' else None)
canvas2.save('frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card2-sambungan.webp', quality=95)

# Card 3: Component 3 (832 x 390)
c3 = im.crop((1088, 419, 1088 + 832, 419 + 390))
# Render is X: 151 to 787, Y: 45 to 264 (636 x 219)
render3 = c3.crop((151, 45, 787, 264))
# For 5-col container (target 800 x 360):
canvas3 = Image.new('RGB', (800, 360), (255, 255, 255))
# Center render3: scale to height 280 -> scale = 280/219 = 1.278 -> width = 636 * 1.278 = 813. Or scale to width 740:
scale3 = 740 / render3.width
w3 = 740
h3 = int(render3.height * scale3)
r3_res = render3.resize((w3, h3), Image.Resampling.LANCZOS)
canvas3.paste(r3_res, ((800 - w3) // 2, (360 - h3) // 2), r3_res if r3_res.mode == 'RGBA' else None)
canvas3.save('frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card3-dayaalir.webp', quality=95)

print('Generated clean KR-5 showcase cards')
