import subprocess
import os
from PIL import Image

chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
out_png = os.path.abspath("fullpage.png")

cmd = [
    chrome,
    "--headless=new",
    "--disable-gpu",
    f"--screenshot={out_png}",
    "--window-size=1280,5000",
    "http://localhost:3000/detail-produk-roofing-wailing-atap-kr10-760"
]

res = subprocess.run(cmd, capture_output=True, text=True, timeout=20)
print("Returncode:", res.returncode)
if os.path.exists(out_png):
    im = Image.open(out_png)
    print("Fullpage size:", im.size)
    # Search vertically for text or banner
    # Let's save slices every 800px so we can see which slice contains the technical banner!
    for i, y in enumerate(range(0, im.height, 800)):
        slice_im = im.crop((0, y, im.width, min(y + 800, im.height)))
        slice_im.save(f"slice_{i}.png")
        print(f"Slice {i}: y={y} to {min(y+800, im.height)}")
