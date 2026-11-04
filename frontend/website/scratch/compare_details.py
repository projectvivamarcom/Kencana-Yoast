from PIL import Image
import numpy as np

img = Image.open(r'c:\Kencana-Yoast\frontend\website\public\assets\roofing-walling\atap\Detail-Produk-Atap-Lengkung.png')
print('Detail-Produk-Atap-Lengkung:', img.size, img.mode)

detil = Image.open(r'c:\Kencana-Yoast\frontend\website\public\assets\roofing-walling\atap\detil-produk-atap-lengkung.png')
print('detil-produk-atap-lengkung:', detil.size, detil.mode)

# Let's see if detil is a subcrop of Detail-Produk-Atap-Lengkung:
# Compare sizes:
# detil: (1080, 461)
# Detail: (1080, 928)
arr_detil = np.array(detil)
arr_detail = np.array(img)

# Is the top half or bottom half identical?
diff_top = np.abs(arr_detail[:461, :, :3].astype(int) - arr_detil[:, :, :3].astype(int))
print('Diff top:', diff_top.mean())

diff_bot = np.abs(arr_detail[467:, :, :3].astype(int) - arr_detil[:, :, :3].astype(int))
print('Diff bot:', diff_bot.mean())
