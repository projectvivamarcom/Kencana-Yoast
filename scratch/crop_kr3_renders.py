from PIL import Image
import numpy as np

im = Image.open('frontend/website/public/assets/img/detil-produk-kr3.webp')

c1 = im.crop((0, 0, 1042, 809))
arr1 = np.array(c1)
mask1 = np.any(arr1[:, :, :3] < 245, axis=2) & (arr1[:, :, 3] > 0)
mask1[600:, :] = False
rows1 = np.where(np.any(mask1, axis=1))[0]
cols1 = np.where(np.any(mask1, axis=0))[0]
print('KR-3 Card 1 render bbox:', cols1[0], rows1[0], cols1[-1], rows1[-1], 'size:', cols1[-1]-cols1[0], rows1[-1]-rows1[0])

c2 = im.crop((1088, 0, 1088 + 832, 390))
arr2 = np.array(c2)
mask2 = np.any(arr2[:, :, :3] < 245, axis=2) & (arr2[:, :, 3] > 0)
mask2[:260, 500:] = False
rows2 = np.where(np.any(mask2, axis=1))[0]
cols2 = np.where(np.any(mask2, axis=0))[0]
print('KR-3 Card 2 render bbox:', cols2[0], rows2[0], cols2[-1], rows2[-1], 'size:', cols2[-1]-cols2[0], rows2[-1]-rows2[0])

c3 = im.crop((1088, 419, 1088 + 832, 419 + 390))
arr3 = np.array(c3)
mask3 = np.any(arr3[:, :, :3] < 245, axis=2) & (arr3[:, :, 3] > 0)
mask3[240:, :360] = False
rows3 = np.where(np.any(mask3, axis=1))[0]
cols3 = np.where(np.any(mask3, axis=0))[0]
print('KR-3 Card 3 render bbox:', cols3[0], rows3[0], cols3[-1], rows3[-1], 'size:', cols3[-1]-cols3[0], rows3[-1]-rows3[0])
