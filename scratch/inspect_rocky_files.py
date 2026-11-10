from PIL import Image

for f in [
    'frontend/website/public/assets/roofing-walling/genteng/genteng-rocky.png',
    'frontend/website/public/assets/roofing-walling/genteng/raw-rocky.png',
    'frontend/website/public/assets/roofing-walling/genteng/spesifikasi-genteng-rocky.png',
    'frontend/website/public/assets/img/spesifikasi-genteng-rocky-2.png'
]:
    try:
        im = Image.open(f)
        print(f, im.size, im.mode)
        # save a small preview in scratch
        im.copy().resize((im.width//2, im.height//2)).save(f'scratch/inspect_{os.path.basename(f)}')
    except Exception as e:
        print(f, e)
