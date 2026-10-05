from PIL import Image

src = r'C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.user_uploaded/media_1791167754000_163ad2b0.png'
im = Image.open(src)
print('Source format:', im.format, 'Size:', im.size, 'Mode:', im.mode)

# Crop to bbox
bbox = im.getbbox()
print('bbox:', bbox)
cropped = im.crop(bbox)

# Add minimal transparent padding (e.g. 6px all around)
pad = 6
w, h = cropped.size
out = Image.new('RGBA', (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
out.paste(cropped, (pad, pad))

# Save to public/assets/img/home/bajaberat-clean.png
dest = 'public/assets/img/home/bajaberat-clean.png'
out.save(dest, format='PNG')
print('Saved to', dest, 'Size:', out.size)

# Also save a 2x version using high-quality resampling (Lanczos) just in case
out_2x = out.resize((out.size[0] * 2, out.size[1] * 2), Image.Resampling.LANCZOS)
dest_2x = 'public/assets/img/home/bajaberat-clean@2x.png'
out_2x.save(dest_2x, format='PNG')
print('Saved 2x to', dest_2x, 'Size:', out_2x.size)
