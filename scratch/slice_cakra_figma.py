from PIL import Image

im = Image.open('frontend/website/public/assets/img/detil-produk-genteng-cakra.webp')
c1 = im.crop((0, 0, 1042, 819))
c2 = im.crop((1088, 0, 1088 + 832, 395))
c3 = im.crop((1088, 420, 1088 + 832, 420 + 395))

c1.save('scratch/cakra_c1_figma.png')
c2.save('scratch/cakra_c2_figma.png')
c3.save('scratch/cakra_c3_figma.png')
print('Saved cakra figma cards')
