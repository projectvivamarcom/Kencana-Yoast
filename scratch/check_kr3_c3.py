from PIL import Image

kr3_full = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')
c3 = kr3_full.crop((1088, 419, 1088 + 832, 419 + 390))

# Let's save slices of c3 to see where the text "Daya alir optimal" is located
c3_slice1 = c3.crop((101, 67, 796, 220))
c3_slice2 = c3.crop((101, 220, 796, 295))
c3_slice1.save('scratch/kr3_c3_slice1.png')
c3_slice2.save('scratch/kr3_c3_slice2.png')

# Let's run OCR on c3_slice2
print('Saved slices of c3')
