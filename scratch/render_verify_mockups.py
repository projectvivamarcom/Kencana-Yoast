from PIL import Image, ImageDraw
import os

OUT_DIR = 'frontend/website/public/assets/roofing-walling/atap'

def fit_cover(im, target_w, target_h):
    ratio = im.width / im.height
    tratio = target_w / target_h
    if ratio > tratio:
        # wider than target: fit height, crop width
        new_h = target_h
        new_w = round(new_h * ratio)
        resized = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
        left = (new_w - target_w) // 2
        return resized.crop((left, 0, left + target_w, target_h))
    else:
        # taller than target: fit width, crop height
        new_w = target_w
        new_h = round(new_w / ratio)
        resized = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
        top = (new_h - target_h) // 2
        return resized.crop((0, top, target_w, top + target_h))

def make_3card_mockup(prefix, out_name):
    c1 = fit_cover(Image.open(os.path.join(OUT_DIR, f'{prefix}-showcase-card1.webp')), 638, 340)
    c2 = fit_cover(Image.open(os.path.join(OUT_DIR, f'{prefix}-showcase-card2.webp')), 440, 140)
    c3 = fit_cover(Image.open(os.path.join(OUT_DIR, f'{prefix}-showcase-card3.webp')), 440, 140)

    canvas = Image.new('RGB', (1120, 440), (248, 249, 250))
    draw = ImageDraw.Draw(canvas)

    # Card 1 box (20, 20) to (658, 420)
    draw.rounded_rectangle([20, 20, 658, 420], radius=16, fill=(255, 255, 255), outline=(226, 232, 240))
    canvas.paste(c1, (20, 20))
    draw.line([20, 360, 658, 360], fill=(241, 245, 249))

    # Card 2 box (674, 20) to (1114, 212)
    draw.rounded_rectangle([674, 20, 1114, 212], radius=12, fill=(255, 255, 255), outline=(226, 232, 240))
    canvas.paste(c2, (674, 20))
    draw.line([674, 160, 1114, 160], fill=(241, 245, 249))

    # Card 3 box (674, 228) to (1114, 420)
    draw.rounded_rectangle([674, 228, 1114, 420], radius=12, fill=(255, 255, 255), outline=(226, 232, 240))
    canvas.paste(c3, (674, 228))
    draw.line([674, 368, 1114, 368], fill=(241, 245, 249))

    canvas.save(out_name)
    print(f'Saved {out_name}')

make_3card_mockup('kr10', 'scratch/verify_mockup_kr10.png')
make_3card_mockup('gelombang-bulat', 'scratch/verify_mockup_gb.png')
make_3card_mockup('lengkung-flora', 'scratch/verify_mockup_lf.png')
make_3card_mockup('airclad', 'scratch/verify_mockup_airclad.png')
