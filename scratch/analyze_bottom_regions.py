from PIL import Image
import numpy as np

cards_to_check = [
    'kr5-showcase-card2-sambungan.webp',
    'kr3-showcase-card2-sambungan.webp',
    'ecosnap-showcase-card2.webp',
    'ecosnap-showcase-card3.webp',
    'ecospan-showcase-card2.webp',
    'ecospan-showcase-card3.webp',
    'trimlock-showcase-card3.webp',
    'ecotrim-showcase-card2.webp',
    'ecotrim-showcase-card3.webp',
    'econine-showcase-card3.webp',
    'kr9-showcase-card2.webp',
    'kr9-showcase-card3.webp',
    'kr12-showcase-card3.webp',
    'ecoclip-showcase-card2.webp',
]

for c in cards_to_check:
    im = Image.open(f'scratch/bottom_{c}.png')
    arr = np.array(im)
    # Check width of non-white continuous regions:
    # Text letters are small disconnected clusters (width < 30px, separated by white spaces)
    # 3D renders are large continuous solid bands (width > 200px)
    cols = np.where(np.any(arr[:, :, :3] < 240, axis=0))[0]
    if len(cols) > 0:
        span = cols[-1] - cols[0]
        density = len(cols) / (span + 1)
        print(f'{c}: X={cols[0]}..{cols[-1]} (span={span}), filled_cols={len(cols)}, density={density:.2f}')
