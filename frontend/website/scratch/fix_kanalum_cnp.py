from PIL import Image

# 1. KANALUM: Use ultra-HD 1920x1280 source
kanalum_src = 'public/assets/img/Kanalum-baru-1-1.png'
im_k = Image.open(kanalum_src)
bbox_k = im_k.getbbox()
print('Kanalum bbox:', bbox_k)
crop_k = im_k.crop(bbox_k)
pad_k = 24
out_k = Image.new('RGBA', (crop_k.width + pad_k * 2, crop_k.height + pad_k * 2), (0, 0, 0, 0))
out_k.paste(crop_k, (pad_k, pad_k))

out_k.save('public/assets/struktural/prod-kanalum-clean.png', format='PNG')
print('Saved Kanalum HD clean:', out_k.size, 'alpha corners:', out_k.getpixel((0,0)))

# 2. CNP BAJA HITAM: Use transparent card-clean-cnp-baja-hitam.png
cnp_src = 'public/assets/struktural/card-clean-cnp-baja-hitam.png'
im_c = Image.open(cnp_src)
bbox_c = im_c.getbbox()
print('CNP bbox:', bbox_c)
crop_c = im_c.crop(bbox_c)
pad_c = 16
out_c = Image.new('RGBA', (crop_c.width + pad_c * 2, crop_c.height + pad_c * 2), (0, 0, 0, 0))
out_c.paste(crop_c, (pad_c, pad_c))

# Upscale CNP with Lanczos so it is large and crisp on wide screens (match ~1400px width)
scale_factor = 2
out_c_hd = out_c.resize((out_c.width * scale_factor, out_c.height * scale_factor), Image.Resampling.LANCZOS)

out_c_hd.save('public/assets/struktural/prod-cnp-baja-clean.png', format='PNG')
print('Saved CNP Baja Hitam HD clean:', out_c_hd.size, 'alpha corners:', out_c_hd.getpixel((0,0)))
