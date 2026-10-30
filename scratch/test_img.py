from PIL import Image

im = Image.open('scratch/exact_banners/detail-produk-struktural-baja-berat-cnp-baja-hitam.png')
print("Mode:", im.mode, "Size:", im.size)
# Sample pixel at center
print("Pixel at (100, 100):", im.getpixel((100, 100)))
print("Pixel at (500, 300):", im.getpixel((500, 300)))
print("Pixel at (1000, 300):", im.getpixel((1000, 300)))

