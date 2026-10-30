from PIL import Image

for name in ['detail-produk-struktural-baja-berat-cnp-baja-hitam', 'detail-produk-struktural-rangka-atap-reng']:
    p = f"scratch/exact_banners/{name}.png"
    im = Image.open(p).convert('RGB')
    w, h = im.size
    print(f"=== {name} ===")
    # Crop left half and right half around y=300..450
    # check average brightness
    for col_frac in [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]:
        x = int(w * col_frac)
        col = [im.getpixel((x, y)) for y in range(250, 450, 20)]
        print(f"  x={col_frac*100:.0f}%: {col[0]}")

