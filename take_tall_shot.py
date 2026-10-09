import subprocess
import os

chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
out_png = os.path.abspath("test_page_shot_tall.png")

cmd = [
    chrome,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    f"--screenshot={out_png}",
    "--window-size=1280,2400",
    "http://localhost:3000/detail-produk-roofing-wailing-atap-kr10-760"
]

res = subprocess.run(cmd, capture_output=True, text=True, timeout=20)
print("Returncode:", res.returncode)
print("File size:", os.path.getsize(out_png))
