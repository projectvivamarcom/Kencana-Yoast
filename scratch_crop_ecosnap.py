from PIL import Image

artifact_dir = r"C:\Users\KENCANA\.gemini\antigravity\brain\c473fc7c-e1f8-43da-aae6-0108c148ba7c"
img = Image.open('C:/Kencana-Yoast/ecosnap_local.png')
w, h = img.size

# Save in 400px steps
for i in range(1200, h, 400):
    crop = img.crop((0, i, w, min(h, i + 500)))
    crop.save(f"{artifact_dir}/ecosnap_slice_{i}.png")
print("Done")
