from PIL import Image

# 1. Base other cards
hol_1x = Image.open('frontend/website/public/assets/struktural/card-plafon-hollow.png')
fur_1x = Image.open('frontend/website/public/assets/struktural/card-plafon-furing.png')
shad_1x = Image.open('frontend/website/public/assets/struktural/card-plafon-shadow-line.png')

# Variant 1: Extended 3D ray-traced extrusion of current Wall Angle
# Let's build high quality extended 2x and 1x
def build_variant_1():
    im = Image.open('frontend/website/public/assets/struktural/card-plafon-wall-angle@2x.png').convert('RGBA')
    w, h = 658, 878

    def top_y(x):
        return -0.7625 * x + 689.5

    def bot_y(x):
        return -0.9125 * x + 900.5

    # Extend from x=450 to x=800 (so even if shifted right, it covers w=658)
    ext_w = 800
    ext_canvas = Image.new('RGBA', (ext_w, h), (0, 0, 0, 0))
    ext_canvas.paste(im, (0, 0))

    src_min_x = 380
    src_max_x = 435
    src_len = src_max_x - src_min_x

    for x in range(450, ext_w):
        offset = (x - 450) % (2 * src_len)
        x_src = src_min_x + offset if offset < src_len else src_max_x - (offset - src_len)

        t_y = top_y(x)
        b_y = bot_y(x)
        span_y = b_y - t_y

        t_src = top_y(x_src)
        b_src = bot_y(x_src)
        span_src = b_src - t_src

        for y in range(int(t_y) - 4, int(b_y) + 5):
            if y >= h:
                continue
            v = (y - t_y) / span_y
            y_src = t_src + v * span_src
            iy_src = int(round(y_src))
            if 0 <= iy_src < h:
                p = im.getpixel((int(x_src), iy_src))
                alpha = p[3]
                dist_top = y - t_y
                dist_bot = b_y - y
                if dist_top < 0:
                    alpha = int(alpha * max(0.0, 1.0 + dist_top))
                elif dist_bot < 0:
                    alpha = int(alpha * max(0.0, 1.0 + dist_bot))
                ext_canvas.putpixel((x, y), (p[0], p[1], p[2], alpha))

    # Shift down by 60px in 2x (30px in 1x) and right by 16px in 2x (8px in 1x)
    final_2x = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    final_2x.paste(ext_canvas, (16, 60), ext_canvas)
    
    final_1x = final_2x.resize((329, 439), Image.Resampling.LANCZOS)
    return final_2x, final_1x

# Variant 2: Clean Wall Angle (flipped and fitted)
def build_variant_2():
    clean = Image.open('frontend/website/public/assets/struktural/card-clean-wall-angle.png')
    clean_flipped = clean.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    crop = clean_flipped.crop(clean_flipped.getbbox())
    
    # Scale crop so height is ~330px in 2x
    target_h = 330
    scale = target_h / crop.height
    target_w = int(crop.width * scale)
    scaled = crop.resize((target_w, target_h), Image.Resampling.LANCZOS)
    
    final_2x = Image.new('RGBA', (658, 878), (0, 0, 0, 0))
    final_2x.paste(scaled, (170, 390), scaled)
    
    final_1x = final_2x.resize((329, 439), Image.Resampling.LANCZOS)
    return final_2x, final_1x

v1_2x, v1_1x = build_variant_1()
v2_2x, v2_1x = build_variant_2()

v1_2x.save('frontend/website/scratch/v1_wall_angle_2x.png')
v1_1x.save('frontend/website/scratch/v1_wall_angle_1x.png')
v2_2x.save('frontend/website/scratch/v2_wall_angle_2x.png')
v2_1x.save('frontend/website/scratch/v2_wall_angle_1x.png')

# Create strips
for name, wa in [('compare_v1.png', v1_1x), ('compare_v2.png', v2_1x)]:
    cards = [hol_1x, fur_1x, wa, shad_1x]
    w, h = 329, 439
    gap = 20
    strip = Image.new('RGBA', (4 * w + 3 * gap + 40, h + 40), (255, 255, 255, 255))
    for i, card in enumerate(cards):
        bg = Image.new('RGBA', (w, h), (246, 246, 246, 255))
        bg.alpha_composite(card)
        strip.paste(bg, (20 + i * (w + gap), 20))
    strip.save('frontend/website/scratch/' + name)
    print('Saved', name)
