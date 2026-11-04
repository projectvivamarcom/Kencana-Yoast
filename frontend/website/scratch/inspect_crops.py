from PIL import Image

detil = Image.open(r'c:\Kencana-Yoast\frontend\website\public\assets\roofing-walling\atap\detil-produk-atap-lengkung.png')
w, h = detil.size

# Left part: x=0 to 400
left_part = detil.crop((0, 0, 420, h))
# Right part: x=800 to 1080
right_part = detil.crop((820, 0, w, h))

# Also let's check non-empty bbox of left and right
print('Left bbox:', left_part.getbbox())
print('Right bbox:', right_part.getbbox())

left_part.save(r'C:\Users\KENCANA\.gemini\antigravity\brain\ae087c4d-097c-469c-9c5f-59f4f0d53442\detil_left_crop.png')
right_part.save(r'C:\Users\KENCANA\.gemini\antigravity\brain\ae087c4d-097c-469c-9c5f-59f4f0d53442\detil_right_crop.png')

# Also let's check Detail-Produk-Atap-Lengkung.png
detail = Image.open(r'c:\Kencana-Yoast\frontend\website\public\assets\roofing-walling\atap\Detail-Produk-Atap-Lengkung.png')
w2, h2 = detail.size
print('Detail-Produk-Atap-Lengkung bbox:', detail.getbbox())
detail.save(r'C:\Users\KENCANA\.gemini\antigravity\brain\ae087c4d-097c-469c-9c5f-59f4f0d53442\detail_all.png')
