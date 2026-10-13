import os
from PIL import Image

src_path = r'C:\Users\KENCANA\.gemini\antigravity\brain\5fa5fc51-c838-46ef-9736-9b1180c6dea4\.user_uploaded\media_1791861633352_79aae658.png'
im = Image.open(src_path)
print(f'Original size: {im.size}')

# Pad with 30px transparent space around it so drop shadows and hover transforms never clip
pad_x = 40
pad_y = 30
new_w = im.width + pad_x * 2
new_h = im.height + pad_y * 2

padded = Image.new('RGBA', (new_w, new_h), (0, 0, 0, 0))
padded.paste(im, (pad_x, pad_y))

dest1 = r'frontend/website/public/assets/struktural/showcase-endstop-mencegah-luberan.png'
dest2 = r'frontend/website/public/assets/struktural/card-clean-endstop.png'

padded.save(dest1, format='PNG')
print(f'Saved {dest1} ({padded.size})')

padded.save(dest2, format='PNG')
print(f'Saved {dest2} ({padded.size})')

# Also webp
dest1_webp = r'frontend/website/public/assets/struktural/showcase-endstop-mencegah-luberan.webp'
padded.save(dest1_webp, format='WEBP')
print(f'Saved {dest1_webp}')
