from PIL import Image

im = Image.open('scratch/para_para_fixed_crop.png').convert('RGB')
w, h = im.size

# Let's inspect along y = 180 (middle of the banner)
# from x = 300 to x = 800 with step 25
print("Y=180 across X:")
for x in range(300, 800, 25):
    print(f"x={x}: {im.getpixel((x, 180))}")

