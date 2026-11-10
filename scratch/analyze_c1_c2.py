from PIL import Image
import numpy as np

for name in ['rocky_c1_view.png', 'rocky_c2_view.png']:
    im = Image.open(f'scratch/{name}')
    arr = np.array(im)
    mask = arr[:, :, 3] > 0
    print(f'=== {name} ===')
    print('Shape:', arr.shape)
    if np.any(mask):
        sub = arr[mask][:, :3]
        print('Mean RGB:', np.mean(sub, axis=0))
        # Min/max
        print('Min RGB:', np.min(sub, axis=0), 'Max RGB:', np.max(sub, axis=0))
