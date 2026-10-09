from PIL import Image

artifact_dir = r"C:\Users\KENCANA\.gemini\antigravity\brain\c473fc7c-e1f8-43da-aae6-0108c148ba7c"

img_local = Image.open('C:/Kencana-Yoast/local_page.png')
print("local size:", img_local.size)
img_ref = Image.open('C:/Kencana-Yoast/ref_page.png')
print("ref size:", img_ref.size)

# Find where the banner is in ref_page:
# Let's crop vertical slices of ref_page to find it
w_r, h_r = img_ref.size
for i in range(0, h_r, 500):
    crop = img_ref.crop((0, i, w_r, min(h_r, i + 600)))
    crop.save(f"{artifact_dir}/ref_slice_{i}.png")

w_l, h_l = img_local.size
for i in range(0, h_l, 500):
    crop = img_local.crop((0, i, w_l, min(h_l, i + 600)))
    crop.save(f"{artifact_dir}/local_slice_{i}.png")

print("Slices saved!")
