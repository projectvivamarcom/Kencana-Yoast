from PIL import Image

im = Image.open('scratch/screenshots/detail-produk-struktural-rangka-atap-reng.png')
print("Reng screenshot size:", im.size)
crop = im.crop((0, 150, im.size[0], 550))
crop.save('scratch/reng_crop.png')
print("Saved scratch/reng_crop.png")

