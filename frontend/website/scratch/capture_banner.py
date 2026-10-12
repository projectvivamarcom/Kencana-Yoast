import urllib.request
import subprocess
import time
from PIL import Image

# Use Edge with a tall window to capture the entire page
cmd = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "--headless=new",
    "--disable-gpu",
    "--screenshot=c:\Kencana-Yoast\edge_full_kanalum.png",
    "--window-size=1440,3500",
    "http://localhost:3000/detail-produk-struktural-baja-berat-kanalum"
]
subprocess.run(cmd, check=True)
print("Full screenshot captured")

# Now let's find the banner in edge_full_kanalum.png
im = Image.open(r"c:\Kencana-Yoast\edge_full_kanalum.png")
print("Full size:", im.size)

# The banner is section 3, after hero and intro showcase.
# Let's crop from y=1200 to y=2200 and save
crop = im.crop((0, 1300, im.width, 2100))
crop.save(r"c:\Kencana-Yoast\kanalum_technical_banner_live.png")
print("Saved kanalum_technical_banner_live.png")
