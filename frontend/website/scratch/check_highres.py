from PIL import Image

for p in ['public/assets/img/Kanalum-baru-1-1.png', 'public/images/articles/content/056d8d7f_Kanalum-baru-1-1.png', 'public/images/articles/content/fb6ffdaa_CNP-1-1-1024x447.png']:
    try:
        im = Image.open(p)
        print(p, im.size, im.mode)
    except Exception as e:
        print(p, e)
