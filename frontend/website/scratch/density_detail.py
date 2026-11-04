from PIL import Image
import numpy as np

img = Image.open(r'c:\Kencana-Yoast\frontend\website\public\assets\roofing-walling\atap\Detail-Produk-Atap-Lengkung.png')
w, h = img.size
print(f"Size: {w}x{h}")

# Check horizontal lines or sections by analyzing row densities
arr = np.array(img)
alpha = arr[:, :, 3]
rgb = arr[:, :, :3]

# Row density of non-transparent non-white pixels
content_mask = (alpha > 20) & ~((rgb[:,:,0] > 240) & (rgb[:,:,1] > 240) & (rgb[:,:,2] > 240))
row_density = content_mask.sum(axis=1)

for y in range(0, h, 20):
    dens = row_density[y:y+20].mean()
    bar = '#' * int(dens / 20)
    print(f"y={y:4d}..{y+20:4d}: {dens:5.1f} {bar}")
