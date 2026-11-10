from PIL import Image

im = Image.open('frontend/website/public/assets/roofing-walling/genteng/raw-rocky.png')
# let's save 4 vertical slices
h = im.height
w = im.width
for i in range(4):
    slice_img = im.crop((0, i*h//4, w, (i+1)*h//4))
    slice_img.save(f'scratch/rocky_slice_{i}.png')

print('Saved slices of raw-rocky.png')
