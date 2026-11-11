import os
from PIL import Image

dir_path = 'scratch/standard_baja_partisi'

for fname in os.listdir(dir_path):
    if fname.endswith('.png'):
        p = os.path.join(dir_path, fname)
        img = Image.open(p).convert('RGB')
        w, h = img.size
        non_white_edges = 0
        # Check top and bottom rows
        for x in range(w):
            if img.getpixel((x, 0)) != (255, 255, 255):
                non_white_edges += 1
            if img.getpixel((x, h - 1)) != (255, 255, 255):
                non_white_edges += 1
        # Check left and right columns
        for y in range(h):
            if img.getpixel((0, y)) != (255, 255, 255):
                non_white_edges += 1
            if img.getpixel((w - 1, y)) != (255, 255, 255):
                non_white_edges += 1
                
        print(f"{fname:38} | size={str(img.size):10} | non_white_perimeter_pixels={non_white_edges}")
