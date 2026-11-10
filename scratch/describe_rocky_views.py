from PIL import Image
import numpy as np

im = Image.open('frontend/website/public/assets/roofing-walling/genteng/raw-rocky.png')
# Comp 0: Y=0..270
# Comp 1: Y=270..540
# Comp 2: Y=540..810

# Let's see what each crop actually depicts:
c0 = im.crop((0, 0, 810, 270))
c1 = im.crop((190, 270, 630, 540))
c2 = im.crop((70, 540, 760, 800))

c0.save('scratch/rocky_c0_view.png')
c1.save('scratch/rocky_c1_view.png')
c2.save('scratch/rocky_c2_view.png')

print('c0 size:', c0.size, 'c1 size:', c1.size, 'c2 size:', c2.size)
