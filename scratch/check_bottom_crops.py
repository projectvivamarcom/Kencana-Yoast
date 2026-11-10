from PIL import Image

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
    im = Image.open(f'frontend/website/public/assets/roofing-walling/atap/{c}')
    # crop bottom 80px: Y=280..360
    b = im.crop((0, 280, 800, 360))
    b.save(f'scratch/bottom_{c}.png')
print('Saved bottom crops for visual inspection')
