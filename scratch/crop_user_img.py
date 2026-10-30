from PIL import Image

uploaded_img = Image.open('C:/Users/KENCANA/.gemini/antigravity/brain/fee7d52f-caab-4f34-b6c7-276b44e8e860/.user_uploaded/media_1793329343537_0c331cfd.jpg')
print(f"User image size: {uploaded_img.size}")

# The user screenshot is 1024x576 or similar.
# Let's crop the banner area
w, h = uploaded_img.size
banner_crop = uploaded_img.crop((0, int(h * 0.15), w, int(h * 0.85)))
banner_crop.save('scratch/user_banner_crop.png')
print("Saved scratch/user_banner_crop.png")

