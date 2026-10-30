import os
from PIL import Image

def analyze_img(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    print(f"\nAnalyzing {path} ({w}x{h})")
    # divide into left half and right half
    # sample pixels across y = 0.3h .. 0.7h
    left_dark = 0
    right_dark = 0
    total = 0
    for y in range(int(h * 0.3), int(h * 0.7), 10):
        for x_left in range(0, int(w * 0.45), 10):
            p = im.getpixel((x_left, y))
            # measure darkness
            if (p[0] + p[1] + p[2]) / 3 < 100:
                left_dark += 1
            total += 1
        for x_right in range(int(w * 0.55), w, 10):
            p = im.getpixel((x_right, y))
            if (p[0] + p[1] + p[2]) / 3 < 100:
                right_dark += 1
    print(f"  Left dark pixels: {left_dark}, Right dark pixels: {right_dark}")

analyze_img('frontend/website/public/assets/struktural/exp-kanalum-praktis.jpg')
analyze_img('frontend/website/public/assets/struktural/hero-reng-asimetris.webp')

