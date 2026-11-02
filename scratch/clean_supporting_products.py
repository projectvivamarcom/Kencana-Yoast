from PIL import Image
import os

p = r'C:\Kencana-Yoast\frontend\website\public\images\products\para-para'
orig = Image.open(r'C:\Users\KENCANA\.gemini\antigravity\brain\8a87b230-5adf-41d7-87c5-d0bef3992ec7\.user_uploaded\media_1793605925801_0389d591.jpg')

# 1. Hanger product (top-left card inside Produk Pendukung)
# Card bounding box in orig: x: 350 to 472, y: 367 to 456
# Inside photo area: x: 355 to 468, y: 370 to 438
hanger_img = orig.crop((354, 370, 468, 438))
hanger_img.save(os.path.join(p, 'acc-hanger.png'))

# 2. Bracket L product (top-right card)
# Inside photo area: x: 484 to 598, y: 370 to 438
bracket_img = orig.crop((484, 370, 598, 438))
bracket_img.save(os.path.join(p, 'acc-bracket-l.png'))

# 3. T-ROD M4 (bottom-left card)
# Inside photo area: x: 354 to 468, y: 470 to 538
trod_img = orig.crop((354, 470, 468, 538))
trod_img.save(os.path.join(p, 'acc-trod-m4.png'))

# 4. Penutup Para-Para (bottom-right card)
# Inside photo area: x: 484 to 598, y: 470 to 538
penutup_img = orig.crop((484, 470, 598, 538))
penutup_img.save(os.path.join(p, 'acc-penutup-parapara.png'))

print('All 4 supporting products cropped and saved:')
print('Hanger:', hanger_img.size)
print('Bracket L:', bracket_img.size)
print('T-ROD M4:', trod_img.size)
print('Penutup Para-Para:', penutup_img.size)

