from PIL import Image

im = Image.open('frontend/website/public/assets/roofing-walling/genteng/raw-rocky.png')
# let's save the elements
# Slice 0 (Y=0..270): let's inspect
im.crop((0, 0, 810, 270)).save('scratch/rocky_comp0.png')
# Slice 1 (Y=270..540):
im.crop((0, 270, 810, 540)).save('scratch/rocky_comp1.png')
# Slice 2 (Y=540..810):
im.crop((0, 540, 810, 810)).save('scratch/rocky_comp2.png')
# Slice 3 (Y=810..1080):
im.crop((0, 810, 810, 1080)).save('scratch/rocky_comp3.png')

print('Saved raw-rocky components')
