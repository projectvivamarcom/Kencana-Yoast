from PIL import Image, ImageDraw
import numpy as np

kr3_full = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')
c3 = kr3_full.crop((1088, 419, 1088 + 832, 419 + 390))

# Clean out entire left text region up to X=550 for Y >= 250
c3_clean = c3.copy()
draw = ImageDraw.Draw(c3_clean)
draw.rectangle([0, 250, 550, 390], fill=(255, 255, 255))

arr = np.array(c3_clean)
# Check if ANY non-white pixel exists in X < 550, Y >= 250
non_white = np.sum(arr[250:, :550, :3] < 245)
print('Non-white pixels in masked area:', non_white)

# Crop the full render:
render3 = c3_clean.crop((101, 67, 796, 293))

canvas3 = Image.new('RGB', (800, 360), (255, 255, 255))
scale3 = 740 / render3.width
w3 = 740
h3 = int(render3.height * scale3)
r3_res = render3.resize((w3, h3), Image.Resampling.LANCZOS)
canvas3.paste(r3_res, ((800 - w3) // 2, (360 - h3) // 2), r3_res if r3_res.mode == 'RGBA' else None)
canvas3.save('frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card3-dayaalir.webp', quality=95)

# Verify the output canvas
arr_out = np.array(canvas3)
print('Verifying final canvas: checking for any stray pixel in bottom left/center (Y > 250, X < 500)')
stray = np.sum(arr_out[250:, :500, :3] < 245)
print('Stray pixels in bottom left/center:', stray)
