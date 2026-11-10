from PIL import Image

im = Image.open('frontend/website/public/assets/img/genteng-landingpage.webp')
print('genteng-landingpage size:', im.size)
im.save('scratch/genteng_landingpage.png')
print('Saved genteng-landingpage.png')
