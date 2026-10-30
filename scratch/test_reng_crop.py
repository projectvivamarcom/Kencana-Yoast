from PIL import Image

im = Image.open('scratch/reng_crop.png').convert('RGB')
w, h = im.size
# check brightness across columns at y = 150
for x_frac in [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]:
    x = int(w * x_frac)
    p = im.getpixel((x, 150))
    print(f"x={x_frac*100:.0f}%: {p}")

