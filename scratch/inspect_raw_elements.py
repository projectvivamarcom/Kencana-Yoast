from PIL import Image

# Let's check the existing clean crops in frontend/website/public/assets/roofing-walling/genteng/
# Earlier we saw:
# genteng-cakra-card-tampungan-clean.png (847, 329)
# genteng-cakra-card-sambungan-clean.png (690, 77)
# genteng-cakra-card-dayaalir-clean.png (603, 365)
# genteng-klasik-card-tampungan-clean.png (746, 200)
# genteng-klasik-card-sambungan-clean.png (690, 62)
# genteng-klasik-card-dayaalir-clean.png (606, 330)
# genteng-rocky-card-tampungan-clean.png (746, 200)
# genteng-rocky-card-sambungan-clean.png (690, 62)
# genteng-rocky-card-dayaalir-clean.png (606, 330)
# genteng-toratora-card-tampungan-clean.png (821, 242)
# genteng-toratora-card-sambungan-clean.png (690, 84)
# genteng-toratora-card-dayaalir-clean.png (615, 286)

# Where were those -clean.png files cropped from?
# Let's inspect raw-klasik.png, raw-rocky.png, raw-toratora.png, raw-cakra.png!
for name in ['cakra', 'klasik', 'rocky', 'toratora']:
    im = Image.open(f'frontend/website/public/assets/roofing-walling/genteng/raw-{name}.png')
    print(f'=== RAW {name} ===')
    # find where elements are in this raw image
    import numpy as np
    arr = np.array(im)
    non_white = np.any(arr[:, :, :3] < 240, axis=2) & (arr[:, :, 3] > 0)
    rows = np.where(np.any(non_white, axis=1))[0]
    cols = np.where(np.any(non_white, axis=0))[0]
    print(f'  BBox: X={cols[0]}..{cols[-1]}, Y={rows[0]}..{rows[-1]}')
