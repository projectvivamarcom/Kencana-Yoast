from PIL import Image

im = Image.open('public/assets/img/Kanalum-baru-1-1.png')
print('Size:', im.size)
print('bbox:', im.getbbox())
# Check corners
print('corners:', im.getpixel((0,0)), im.getpixel((im.size[0]-1, 0)))
