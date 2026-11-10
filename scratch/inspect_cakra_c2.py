from PIL import Image

im = Image.open('scratch/cakra_c2_figma.png')
print('Figma Cakra C2 size:', im.size)
# What is in cakra_c2_figma?
# Let's save a crop of the render area
r = im.crop((50, 150, 780, 320))
r.save('scratch/cakra_c2_render_inspect.png')
print('Saved cakra_c2_render_inspect.png')
