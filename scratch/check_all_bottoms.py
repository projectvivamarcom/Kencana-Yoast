from PIL import Image
import numpy as np

products = ['kr5', 'kr3', 'ecosnap', 'ecospan', 'trimlock', 'ecotrim', 'econine', 'kr9', 'kr12', 'upvc', 'ecoclip']

for p in products:
    for ci in [1, 2, 3]:
        if p == 'kr5' and ci == 1:
            fname = f'frontend/website/public/assets/roofing-walling/atap/{p}-showcase-card1-tampungan.webp'
        elif p == 'kr5' and ci == 2:
            fname = f'frontend/website/public/assets/roofing-walling/atap/{p}-showcase-card2-sambungan.webp'
        elif p == 'kr5' and ci == 3:
            fname = f'frontend/website/public/assets/roofing-walling/atap/{p}-showcase-card3-dayaalir.webp'
        elif p == 'kr3' and ci == 1:
            fname = f'frontend/website/public/assets/roofing-walling/atap/{p}-showcase-card1-tampungan.webp'
        elif p == 'kr3' and ci == 2:
            fname = f'frontend/website/public/assets/roofing-walling/atap/{p}-showcase-card2-sambungan.webp'
        elif p == 'kr3' and ci == 3:
            fname = f'frontend/website/public/assets/roofing-walling/atap/{p}-showcase-card3-dayaalir.webp'
        else:
            fname = f'frontend/website/public/assets/roofing-walling/atap/{p}-showcase-card{ci}.webp'
            
        try:
            im = Image.open(fname)
            arr = np.array(im)
            # In 800x360 cards (ci 2, 3), check bottom 60px (Y > 300)
            # In 1000x560 cards (ci 1), check bottom 80px (Y > 480)
            if ci == 1:
                stray = np.sum(arr[480:, :, :3] < 240)
            else:
                stray = np.sum(arr[310:, :, :3] < 240)
            if stray > 0:
                print(f'WARNING: {fname} has {stray} non-white pixels near bottom!')
            else:
                print(f'Clean: {p} card{ci}')
        except Exception as e:
            print(f'Error reading {fname}: {e}')
