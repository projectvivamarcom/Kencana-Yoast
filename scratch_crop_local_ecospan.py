from PIL import Image

artifact_dir = r"C:\Users\KENCANA\.gemini\antigravity\brain\c473fc7c-e1f8-43da-aae6-0108c148ba7c"
img = Image.open('C:/Kencana-Yoast/local_ecospan.png')
w, h = img.size
print("local_ecospan size:", w, h)

# Slices of local_ecospan
for i in range(500, h, 400):
    crop = img.crop((0, i, w, min(h, i + 500)))
    crop.save(f"{artifact_dir}/local_ecospan_slice_{i}.png")
print("Done local ecospan slices")
