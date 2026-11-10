from PIL import Image
import numpy as np

c1 = Image.open('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/kr5_figma_card1.png')
c2 = Image.open('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/kr5_figma_card2.png')
c3 = Image.open('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/kr5_figma_card3.png')

print('c1 figma size:', c1.size)
print('c2 figma size:', c2.size)
print('c3 figma size:', c3.size)

# In c1:
# Where is the roof visual?
# Text is at Y ~ 631 ('Tampungan area atap efisien')
# What is above Y 631?
# Let's crop Y: 0 to 600
c1_img = c1.crop((0, 0, c1.width, 600))
c1_img.convert('RGB').save('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/c1_figma_visual.jpg', quality=95)

# In c2:
# Text is at X ~ 514, Y ~ 172 ('Sambungan rapat antibocor')
# Where is the visual in c2?
c2.convert('RGB').save('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/c2_figma_visual.jpg', quality=95)

# In c3:
# Text is at X ~ 86, Y ~ 262 ('Daya alir optimal')
# Where is the visual in c3?
c3.convert('RGB').save('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/c3_figma_visual.jpg', quality=95)

print('Saved visuals')
