from PIL import Image

im = Image.open('frontend/website/public/assets/roofing-walling/genteng/raw-klasik.png')
# let's save 3 vertical slices to see what's in there
h = im.height
s1 = im.crop((0, 0, im.width, h//3))
s2 = im.crop((0, h//3, im.width, 2*h//3))
s3 = im.crop((0, 2*h//3, im.width, h))

s1.save('scratch/klasik_s1.png')
s2.save('scratch/klasik_s2.png')
s3.save('scratch/klasik_s3.png')

print('Saved slices of raw-klasik')
