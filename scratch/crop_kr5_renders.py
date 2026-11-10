from PIL import Image
import numpy as np

# In kr5 figma:
# Let's inspect where the text was in each card
# Card 1: 'Tampungan area atap efisien' was at Y: 631
# If we look at the card:
# The card has rounded corners, white background
# What is the actual 3D render / drawing of the roof inside Card 1?
c1 = Image.open('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/kr5_figma_card1.png')
# Let's find the bounding box of non-white pixels inside Card 1 (excluding text area around Y > 600)
arr1 = np.array(c1)
mask1 = np.any(arr1[:, :, :3] < 245, axis=2) & (arr1[:, :, 3] > 0)
# zero out text area (Y > 600)
mask1[600:, :] = False
rows1 = np.where(np.any(mask1, axis=1))[0]
cols1 = np.where(np.any(mask1, axis=0))[0]
print('Card 1 render bbox:', cols1[0], rows1[0], cols1[-1], rows1[-1], 'size:', cols1[-1]-cols1[0], rows1[-1]-rows1[0])

# Card 2: 'Sambungan rapat antibocor' was at X: 514 to 750, Y: 172 to 250
c2 = Image.open('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/kr5_figma_card2.png')
arr2 = np.array(c2)
mask2 = np.any(arr2[:, :, :3] < 245, axis=2) & (arr2[:, :, 3] > 0)
# zero out text area (X > 500, Y < 260)
mask2[:260, 500:] = False
rows2 = np.where(np.any(mask2, axis=1))[0]
cols2 = np.where(np.any(mask2, axis=0))[0]
print('Card 2 render bbox:', cols2[0], rows2[0], cols2[-1], rows2[-1], 'size:', cols2[-1]-cols2[0], rows2[-1]-rows2[0])

# Card 3: 'Daya alir optimal' was at X: 86 to 350, Y: 262 to 320
c3 = Image.open('C:/Users/KENCANA/.gemini/antigravity/brain/24b7c81a-897d-4057-a5cb-bc309d149bb8/kr5_figma_card3.png')
arr3 = np.array(c3)
mask3 = np.any(arr3[:, :, :3] < 245, axis=2) & (arr3[:, :, 3] > 0)
# zero out text area (X < 360, Y > 240)
mask3[240:, :360] = False
rows3 = np.where(np.any(mask3, axis=1))[0]
cols3 = np.where(np.any(mask3, axis=0))[0]
print('Card 3 render bbox:', cols3[0], rows3[0], cols3[-1], rows3[-1], 'size:', cols3[-1]-cols3[0], rows3[-1]-rows3[0])
