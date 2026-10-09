from PIL import Image

artifact_dir = r"C:\Users\KENCANA\.gemini\antigravity\brain\c473fc7c-e1f8-43da-aae6-0108c148ba7c"
img = Image.open('C:/Kencana-Yoast/local_ecospan_full.png')
w, h = img.size
print("local_ecospan_full size:", w, h)

# Slices from 2500 to 5000 in 500px steps
for i in range(2500, min(h, 5000), 500):
    crop = img.crop((0, i, w, min(h, i + 600)))
    crop.save(f"{artifact_dir}/local_tall_slice_{i}.png")
print("Done local tall slices")
