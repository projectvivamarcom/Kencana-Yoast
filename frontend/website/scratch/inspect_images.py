import os
from PIL import Image

dir_path = 'public/assets/pendukung'
files = [
    'section-talang-scaled.png',
    'Group-48096234-3.png',
    'talang-3.png',
    'Group-48096485-3.png',
    'Group-48096616-scaled.png',
    'Group-48096458-2-1.png',
    'spesifikasi-2-scaled.png',
    'Group-48096299-1-2.png',
    'Group-48096521-scaled.png',
    'Group-48096834.jpg',
    'Group-48096933.png',
    'Group-48097000.png',
    'Group-48096827-scaled.png',
    'Group-48096834-1.png',
    'Group-48096863-scaled.png',
    'Group-48096970.png'
]

for f in files:
    p = os.path.join(dir_path, f)
    if os.path.exists(p):
        im = Image.open(p)
        print(f"{f:30} size: {im.size} mode: {im.mode}")
    else:
        print(f"{f:30} NOT FOUND")

