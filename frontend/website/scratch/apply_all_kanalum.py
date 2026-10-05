from PIL import Image
import os

src = r'C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.user_uploaded/media_1791167754000_163ad2b0.png'
im = Image.open(src)
print('Source format:', im.format, 'Size:', im.size, 'Mode:', im.mode)

# Crop to bbox
bbox = im.getbbox()
print('bbox:', bbox)
cropped = im.crop(bbox)

# Add minimal padding
pad = 8
w, h = cropped.size
out = Image.new('RGBA', (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
out.paste(cropped, (pad, pad))

# High-resolution version (e.g. 800px wide for crisp display)
target_w = 800
target_h = int(out.size[1] * (target_w / out.size[0]))
out_hd = out.resize((target_w, target_h), Image.Resampling.LANCZOS)

# Save to all target paths
targets = [
    'public/assets/img/home/bajaberat-clean.png',
    'public/assets/img/home/bajaberat-clean@2x.png',
    'public/assets/struktural/prod-kanalum-clean.png'  # Also overwrite old one so even cached/unsaved references get the new image!
]

for t in targets:
    os.makedirs(os.path.dirname(t), exist_ok=True)
    out_hd.save(t, format='PNG')
    print('Saved to', t, 'Size:', out_hd.size)

print('All image targets successfully written!')
