from PIL import Image

im = Image.open('public/assets/struktural/prod-cnp-baja-clean.png')
print('prod-cnp-baja-clean.png size:', im.size, 'mode:', im.mode)
# Check corners / alpha
pixels = list(im.getdata())
alphas = [p[3] for p in pixels if len(p) > 3]
print('Min alpha:', min(alphas), 'Max alpha:', max(alphas))
# Check corner pixels
print('Top-left pixel:', pixels[0])
print('Center-left pixel:', im.getpixel((10, im.size[1]//2)))
print('Center pixel:', im.getpixel((im.size[0]//2, im.size[1]//2)))

im_raw = Image.open('public/assets/struktural/prod-cnp-baja-raw.webp')
print('prod-cnp-baja-raw.webp size:', im_raw.size, 'mode:', im_raw.mode)
print('raw top-left:', im_raw.getpixel((0, 0)))
