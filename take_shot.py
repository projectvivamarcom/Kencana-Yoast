import subprocess
import os

chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
out_png = os.path.abspath("test_page_shot.png")

cmd = [
    chrome,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    f"--screenshot={out_png}",
    "--window-size=1280,1200",
    "http://localhost:3000/detail-produk-roofing-wailing-atap-kr10-760"
]

res = subprocess.run(cmd, capture_output=True, text=True, timeout=20)
print("Returncode:", res.returncode)
print("Output:", res.stdout, res.stderr)
print("File exists:", os.path.exists(out_png))
if os.path.exists(out_png):
    print("File size:", os.path.getsize(out_png))
