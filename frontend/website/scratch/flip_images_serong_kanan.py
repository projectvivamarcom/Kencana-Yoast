from PIL import Image
import os
import shutil

images_to_flip = [
    # 1. Structural Cards
    'frontend/website/public/assets/struktural/card-clean-kanal-c.png',
    'frontend/website/public/assets/struktural/prod-kanal-c-clean.png',
    'frontend/website/public/assets/struktural/card-clean-reng-asimetris.png',
    'frontend/website/public/assets/struktural/prod-reng-asimetris-clean.png',
    'frontend/website/public/assets/struktural/card-clean-u-runner.png',
    'frontend/website/public/assets/struktural/part-u-runner-dudukan.png',
    'frontend/website/public/assets/struktural/card-clean-hollow.png',
    'frontend/website/public/assets/struktural/prod-clean-plafon-hollow.png',
    'frontend/website/public/assets/struktural/card-clean-shadow-line.png',

    # 2. Plafon Vertical Cards
    'frontend/website/public/assets/struktural/card-plafon-hollow.png',
    'frontend/website/public/assets/struktural/card-plafon-hollow@2x.png',
    'frontend/website/public/assets/struktural/card-plafon-furing.png',
    'frontend/website/public/assets/struktural/card-plafon-furing@2x.png',
    'frontend/website/public/assets/struktural/card-plafon-wall-angle.png',
    'frontend/website/public/assets/struktural/card-plafon-wall-angle@2x.png',
    'frontend/website/public/assets/struktural/card-plafon-shadow-line.png',
    'frontend/website/public/assets/struktural/card-plafon-shadow-line@2x.png',

    # 3. Homepage Clean Cards
    'frontend/website/public/assets/img/home/rangkaatap-clean.png',
    'frontend/website/public/assets/img/home/rangka-clean.png',
    'frontend/website/public/assets/img/home/bajaberat-clean.png',
    'frontend/website/public/assets/img/home/bajaberat-clean@2x.png',

    # 4. Webp versions if exist
    'frontend/website/public/assets/struktural/prod-kanal-c-clean.webp',
    'frontend/website/public/assets/struktural/prod-sub-kanal-c.webp',
    'frontend/website/public/assets/struktural/prod-reng-asimetris-clean.webp',
    'frontend/website/public/assets/struktural/prod-sub-reng-asimetris.webp',
    'frontend/website/public/assets/struktural/prod-sub-u-runner.webp',
    'frontend/website/public/assets/struktural/prod-sub-plafon-hollow.webp',
    'frontend/website/public/assets/struktural/prod-sub-plafon-furing.webp',
    'frontend/website/public/assets/struktural/prod-sub-plafon-wall-angle.webp',
    'frontend/website/public/assets/struktural/prod-sub-plafon-shadow-line.webp',
    'frontend/website/public/assets/struktural/card-clean-shadow-line.webp',
    'frontend/website/public/assets/struktural/card-plafon-hollow.webp',
    'frontend/website/public/assets/struktural/card-plafon-hollow@2x.webp',
    'frontend/website/public/assets/struktural/card-plafon-furing.webp',
    'frontend/website/public/assets/struktural/card-plafon-furing@2x.webp',
    'frontend/website/public/assets/struktural/card-plafon-wall-angle.webp',
    'frontend/website/public/assets/struktural/card-plafon-wall-angle@2x.webp',
    'frontend/website/public/assets/struktural/card-plafon-shadow-line.webp',
    'frontend/website/public/assets/struktural/card-plafon-shadow-line@2x.webp',
    'frontend/website/public/assets/struktural/prod-sub-cnp-baja.webp',

    # 5. Talang Main
    'frontend/website/public/assets/talang/talang_main.png',
    'frontend/website/public/assets/pendukung/talang_saluran_hd.png'
]

print(f'Starting flip process for {len(images_to_flip)} images...')
for p in images_to_flip:
    if not os.path.exists(p):
        print('SKIP (not found):', p)
        continue
    try:
        im = Image.open(p)
        fmt = im.format or ('PNG' if p.endswith('.png') else 'WEBP')
        flipped = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        flipped.save(p, format=fmt)
        print('FLIPPED:', p, flipped.size, fmt)
    except Exception as e:
        print('ERROR flipping', p, e)

# 6. Overwrite card-clean-cnp-baja.png with card-clean-cnp-baja-hitam.png
cnp_hitam_path = 'frontend/website/public/assets/struktural/card-clean-cnp-baja-hitam.png'
cnp_baja_path = 'frontend/website/public/assets/struktural/card-clean-cnp-baja.png'
if os.path.exists(cnp_hitam_path):
    shutil.copyfile(cnp_hitam_path, cnp_baja_path)
    print('COPIED card-clean-cnp-baja-hitam.png -> card-clean-cnp-baja.png')

print('All image flips complete!')
