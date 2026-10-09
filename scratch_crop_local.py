from PIL import Image

img = Image.open('C:/Kencana-Yoast/local_page.png')
print("local_page size:", img.size)

# The banner should be in the lower half or middle
# Let's save a crop around y: 800-1600
w, h = img.size
crop = img.crop((0, int(h * 0.4), w, min(h, int(h * 0.8))))
crop.save(r"C:\Users\KENCANA\.gemini\antigravity\brain\c473fc7c-e1f8-43da-aae6-0108c148ba7c\local_banner_crop.png")
print("Saved local_banner_crop.png")
