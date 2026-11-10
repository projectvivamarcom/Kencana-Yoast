import os, glob
from PIL import Image
import numpy as np

for f in sorted(glob.glob('scratch/aksesoris_thumbs/*.png')):
    im = Image.open(f)
    arr = np.array(im)
    # Check if pixels near canvas border are pure white (255, 255, 255)
    border_pixels = np.concatenate([arr[0, :], arr[-1, :], arr[:, 0], arr[:, -1]])
    non_white = np.any(border_pixels < 255, axis=1)
    if non_white.any():
        print(f'{os.path.basename(f):25} Non-white border pixels: {non_white.sum()}/{len(border_pixels)}')
    else:
        print(f'{os.path.basename(f):25} Pure white border OK')
