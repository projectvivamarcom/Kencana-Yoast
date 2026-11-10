from PIL import Image

kr3_full = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')
c3 = kr3_full.crop((1088, 419, 1088 + 832, 419 + 390))

for y_end in [245, 248, 250, 252, 255]:
    c3_test = c3.crop((100, 68, 796, y_end))
    c3_test.save(f'scratch/kr3_c3_test_{y_end}.png')

print('Saved test crops')
