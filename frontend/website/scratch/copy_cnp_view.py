import shutil
from PIL import Image

# Copy card-clean-cnp-baja-hitam
shutil.copy('public/assets/struktural/card-clean-cnp-baja-hitam.png', 'C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/card_clean_cnp_baja_hitam.png')

# Convert prod-cnp-baja-raw.webp to png to inspect
im = Image.open('public/assets/struktural/prod-cnp-baja-raw.webp')
im.save('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/prod_cnp_raw.png')
print('Copied and converted!')
