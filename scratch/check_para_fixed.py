from PIL import Image

im = Image.open('scratch/para_para_fixed.png').convert('RGB')
w, h = im.size

# Find text rightmost pixel
text_xs = []
for y in range(200, 450, 2):
    for x in range(120, 600, 2):
        p = im.getpixel((x, y))
        if p[0] > 220 and p[1] > 220 and p[2] > 220:
            text_xs.append(x)
max_tx = max(text_xs) if text_xs else 0
min_tx = min(text_xs) if text_xs else 0

# Sample clean background color at x=50, y=300
bg = im.getpixel((50, 300))
print(f"Text X range: {min_tx} to {max_tx} (width: {max_tx - min_tx})")
print(f"Background sample: {bg}")

# Find where the slats start (from x=max_tx to w)
slat_starts = []
for y in range(250, 450, 10):
    for x in range(max_tx, w - 100, 4):
        p = im.getpixel((x, y))
        # diff from bg
        d = max(abs(p[0] - bg[0]), abs(p[1] - bg[1]), abs(p[2] - bg[2]))
        if d > 25:
            slat_starts.append(x)
            break

first_slat_x = min(slat_starts) if slat_starts else w
print(f"Slats start at x = {first_slat_x}")
print(f"GAP between text and slats: {first_slat_x - max_tx} px")

# Crop the banner region and save
crop = im.crop((0, 150, w, 550))
crop.save('scratch/para_para_fixed_crop.png')
print("Saved scratch/para_para_fixed_crop.png")

