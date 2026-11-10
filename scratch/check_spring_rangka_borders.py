import os
from PIL import Image
import numpy as np

cards_dir = 'scratch/standard_spring_rangka'
for f in sorted(os.listdir(cards_dir)):
    im = Image.open(os.path.join(cards_dir, f))
    arr = np.array(im)
    borders = np.concatenate([arr[0, :], arr[-1, :], arr[:, 0], arr[:, -1]])
    non_white = np.any(borders < 255, axis=1)
    print(f'{f:35} size={im.size} Non-white border: {non_white.sum()}/{len(borders)}')
