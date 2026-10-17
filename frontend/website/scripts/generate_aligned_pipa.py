from PIL import Image
import os

assets_dir = 'frontend/website/public/assets/struktural'

# ==========================================
# 1. PROCESS 20x20
# ==========================================
print('--- Processing 20x20 ---')
orig_2020 = Image.open(os.path.join(assets_dir, 'pipa-large-20x20.png.bak')).convert('RGBA')

# Step 1a: Rectify text to extract authentic inkjet dots
rot_2020 = orig_2020.rotate(20.9, resample=Image.BICUBIC, expand=True)
# Crop the horizontal text block
w, h = rot_2020.size
pix = rot_2020.load()
dark = [(x, y) for y in range(h) for x in range(w) if pix[x, y][3] > 100 and pix[x, y][0] < 90]
xs, ys = [p[0] for p in dark], [p[1] for p in dark]
horiz_2020 = rot_2020.crop((min(xs) - 10, min(ys) - 10, max(xs) + 10, max(ys) + 10))

# Step 1b: Extract ink layer from horizontal text
hw, hh = horiz_2020.size
hpix = horiz_2020.load()
ink_horiz_2020 = Image.new('RGBA', (hw, hh), (0, 0, 0, 0))
ihpix = ink_horiz_2020.load()
for y in range(hh):
    for x in range(hw):
        r, g, b, a = hpix[x, y]
        if a > 200:
            gray = (r + g + b) // 3
            if gray < 145:
                alpha = int(min(255, (145 - gray) * 3.5))
                ihpix[x, y] = (25, 25, 27, alpha)

# Step 1c: Rotate ink to match upward slope of flipped pipe
ink_sloped_2020 = ink_horiz_2020.rotate(20.85, resample=Image.BICUBIC, expand=True)
crop_ink_2020 = ink_sloped_2020.crop(ink_sloped_2020.getbbox())

# Step 1d: Horizontally flip pipe and clean text area with clean texture from top facet
flipped_2020 = orig_2020.transpose(Image.FLIP_LEFT_RIGHT)
fw, fh = flipped_2020.size
fpix = flipped_2020.load()
clean_2020 = flipped_2020.copy()
cpix = clean_2020.load()

# In 20x20: y_top = int(391 - 0.381 * x)
# Ridge is at y_top + 155
for x in range(150, 990):
    yt = int(391 - 0.381 * x)
    yridge = yt + 155
    for y in range(yt + 70, yridge):
        src_y = yt + 15 + ((y - (yt + 70)) % 45)
        if 0 <= x < fw and 0 <= src_y < fh:
            cpix[x, y] = fpix[x, src_y]

# Step 1e: Composite the clean, un-mirrored text onto the pipe
clean_2020.alpha_composite(crop_ink_2020, (200, -28))

# Save large 20x20 PNG and cutout WEBP
out_large_2020 = os.path.join(assets_dir, 'pipa-large-20x20.png')
clean_2020.save(out_large_2020, 'PNG', optimize=True)
out_cutout_2020 = os.path.join(assets_dir, 'pipa-cutout-20x20.webp')
clean_2020.save(out_cutout_2020, 'WEBP', quality=95)
print(f'Saved {out_large_2020} and {out_cutout_2020}')

# Generate clean centered 800x600 for pipa-clean-20x20.png
bbox_2020 = clean_2020.getbbox()
cropped_2020 = clean_2020.crop(bbox_2020)
cw, ch = cropped_2020.size
scale_2020 = min(680 / cw, 480 / ch)
resized_2020 = cropped_2020.resize((int(cw * scale_2020), int(ch * scale_2020)), Image.LANCZOS)
box_2020 = Image.new('RGBA', (800, 600), (0, 0, 0, 0))
box_2020.alpha_composite(resized_2020, ((800 - resized_2020.width) // 2, (600 - resized_2020.height) // 2))
out_clean_2020 = os.path.join(assets_dir, 'pipa-clean-20x20.png')
box_2020.save(out_clean_2020, 'PNG', optimize=True)
print(f'Saved {out_clean_2020}')


# ==========================================
# 2. PROCESS 20x40
# ==========================================
print('\n--- Processing 20x40 ---')
orig_2040 = Image.open(os.path.join(assets_dir, 'pipa-large-20x40.png.bak')).convert('RGBA')

# Step 2a: Rectify text
rot_2040 = orig_2040.rotate(24.0, resample=Image.BICUBIC, expand=True)
w, h = rot_2040.size
pix = rot_2040.load()
dark = [(x, y) for y in range(h) for x in range(w) if pix[x, y][3] > 100 and pix[x, y][0] < 90]
xs, ys = [p[0] for p in dark], [p[1] for p in dark]
horiz_2040 = rot_2040.crop((min(xs) - 10, min(ys) - 10, max(xs) + 10, max(ys) + 10))

# Step 2b: Extract ink layer
hw, hh = horiz_2040.size
hpix = horiz_2040.load()
ink_horiz_2040 = Image.new('RGBA', (hw, hh), (0, 0, 0, 0))
ihpix = ink_horiz_2040.load()
for y in range(hh):
    for x in range(hw):
        r, g, b, a = hpix[x, y]
        if a > 200:
            gray = (r + g + b) // 3
            if gray < 145:
                alpha = int(min(255, (145 - gray) * 3.5))
                ihpix[x, y] = (25, 25, 27, alpha)

# Step 2c: Rotate ink to match upward slope of flipped pipe
ink_sloped_2040 = ink_horiz_2040.rotate(24.03, resample=Image.BICUBIC, expand=True)
crop_ink_2040 = ink_sloped_2040.crop(ink_sloped_2040.getbbox())

# Step 2d: Horizontally flip pipe and clean text area with smooth horizontal blend
flipped_2040 = orig_2040.transpose(Image.FLIP_LEFT_RIGHT)
fw, fh = flipped_2040.size
fpix = flipped_2040.load()
clean_2040 = flipped_2040.copy()
cpix = clean_2040.load()

# In 20x40: y_top = int(457 - 0.446 * x)
for x in range(180, 980):
    yt = int(457 - 0.446 * x)
    x_fade = 1.0
    if x < 230:
        x_fade = (x - 180) / 50.0
    elif x > 930:
        x_fade = (980 - x) / 50.0
        
    for y in range(yt + 85, yt + 190):
        src_y = yt + 20 + ((y - (yt + 85)) % 50)
        if 0 <= x < fw and 0 <= src_y < fh:
            sr, sg, sb, sa = fpix[x, src_y]
            or_, og, ob, oa = fpix[x, y]
            cpix[x, y] = (int(or_ * (1 - x_fade) + sr * x_fade),
                          int(og * (1 - x_fade) + sg * x_fade),
                          int(ob * (1 - x_fade) + sb * x_fade), oa)

# Step 2e: Composite text
clean_2040.alpha_composite(crop_ink_2040, (240, -32))

# Save large 20x40 PNG and cutout WEBP
out_large_2040 = os.path.join(assets_dir, 'pipa-large-20x40.png')
clean_2040.save(out_large_2040, 'PNG', optimize=True)
out_cutout_2040 = os.path.join(assets_dir, 'pipa-cutout-20x40.webp')
clean_2040.save(out_cutout_2040, 'WEBP', quality=95)
print(f'Saved {out_large_2040} and {out_cutout_2040}')

# Generate clean centered 800x600 for pipa-clean-20x40.png
bbox_2040 = clean_2040.getbbox()
cropped_2040 = clean_2040.crop(bbox_2040)
cw, ch = cropped_2040.size
scale_2040 = min(680 / cw, 480 / ch)
resized_2040 = cropped_2040.resize((int(cw * scale_2040), int(ch * scale_2040)), Image.LANCZOS)
box_2040 = Image.new('RGBA', (800, 600), (0, 0, 0, 0))
box_2040.alpha_composite(resized_2040, ((800 - resized_2040.width) // 2, (600 - resized_2040.height) // 2))
out_clean_2040 = os.path.join(assets_dir, 'pipa-clean-20x40.png')
box_2040.save(out_clean_2040, 'PNG', optimize=True)
print(f'Saved {out_clean_2040}')

print('\nAll images generated successfully!')
