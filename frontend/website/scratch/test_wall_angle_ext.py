from PIL import Image

def extend_wall_angle():
    im = Image.open('frontend/website/public/assets/struktural/card-plafon-wall-angle@2x.png').convert('RGBA')
    w, h = im.size

    # Vanishing point parameters
    # Line 1 (top): y = -0.7625 * x + 689.5
    # Line 2 (bot): y = -0.9125 * x + 900.5
    def top_y(x):
        return -0.7625 * x + 689.5

    def bot_y(x):
        return -0.9125 * x + 900.5

    # Create new canvas
    out = im.copy()
    
    # We want to extend from x=450 to x=w (658)
    # Source range: x in [380, 440] (length 60)
    src_min_x = 380
    src_max_x = 435
    src_len = src_max_x - src_min_x

    # Emboss period around 11 or 22 pixels
    # Let's use a triangular or cyclic mapping so there's no discontinuity at the boundary
    for x in range(450, w):
        # Calculate x_src cyclic ping-pong to make it perfectly seamless
        offset = (x - 450) % (2 * src_len)
        if offset < src_len:
            x_src = src_min_x + offset
        else:
            x_src = src_max_x - (offset - src_len)

        t_y = top_y(x)
        b_y = bot_y(x)
        span_y = b_y - t_y

        t_src = top_y(x_src)
        b_src = bot_y(x_src)
        span_src = b_src - t_src

        # Overwrite column x from t_y - 2 to b_y + 2
        for y in range(int(t_y) - 4, int(b_y) + 5):
            v = (y - t_y) / span_y
            y_src = t_src + v * span_src
            
            # Bilinear or nearest sample at (x_src, y_src)
            iy_src = int(round(y_src))
            if 0 <= iy_src < h:
                p = im.getpixel((int(x_src), iy_src))
                
                # Antialiasing at top and bottom boundaries
                alpha = p[3]
                dist_top = y - t_y
                dist_bot = b_y - y
                if dist_top < 0:
                    alpha = int(alpha * max(0.0, 1.0 + dist_top))
                elif dist_bot < 0:
                    alpha = int(alpha * max(0.0, 1.0 + dist_bot))
                
                out.putpixel((x, y), (p[0], p[1], p[2], alpha))

    # Also clean up any leftover pixels from the old cut end (which was around x=470..570, y=320..440)
    # The old cut end is now completely replaced by the extrusion!
    # Let's save test
    out.save('frontend/website/scratch/test_extended_2x.png')
    print('Saved test_extended_2x.png')

extend_wall_angle()
