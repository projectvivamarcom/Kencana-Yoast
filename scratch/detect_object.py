from PIL import Image

im = Image.open('frontend/website/public/images/products/para-para/Group-48096602-1-scaled.jpg').convert('RGB')
w, h = im.size
print(f"Size: w={w}, h={h}")

# Sample background color at x=10, y=h//2
bg_r, bg_g, bg_b = im.getpixel((10, h // 2))
print(f"Sample bg color: ({bg_r}, {bg_g}, {bg_b})")

for y_frac in [0.3, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7]:
    y = int(h * y_frac)
    for x in range(w):
        r, g, b = im.getpixel((x, y))
        diff = max(abs(r - bg_r), abs(g - bg_g), abs(b - bg_b))
        if diff > 25:
            print(f"At y={y} ({y_frac*100:.0f}%), object starts at x={x} ({x/w*100:.1f}%)")
            break
