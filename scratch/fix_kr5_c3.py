from PIL import Image, ImageDraw
import numpy as np

im = Image.open('frontend/website/public/assets/img/detil-produk-kr5.webp')
c3 = im.crop((1088, 419, 1088 + 832, 419 + 390))

# Clean out text area (X=0..600, Y=240..390)
c3_clean = c3.copy()
draw = ImageDraw.Draw(c3_clean)
draw.rectangle([0, 240, 600, 390], fill=(255, 255, 255))

# Crop the full render (Y=45..264, X=151..787)
render3 = c3_clean.crop((151, 45, 787, 264))

# Compose Card 3 for 5-col container (target 800 x 360)
canvas3 = Image.new('RGB', (800, 360), (255, 255, 255))
scale3 = 740 / render3.width
w3 = 740
h3 = int(render3.height * scale3)
r3_res = render3.resize((w3, h3), Image.Resampling.LANCZOS)
canvas3.paste(r3_res, ((800 - w3) // 2, (360 - h3) // 2), r3_res if r3_res.mode == 'RGBA' else None)
canvas3.save('frontend/website/public/assets/roofing-walling/atap/kr5-showcase-card3-dayaalir.webp', quality=95)

# Verify no non-white pixels in bottom left/center where the text used to be
arr = np.array(canvas3)
stray = np.sum(arr[250:, :500, :3] < 240)
print('KR-5 Card 3 stray pixels in bottom-left:', stray)
