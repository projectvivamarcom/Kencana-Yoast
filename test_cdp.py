import subprocess
import time
import urllib.request
import json
import base64
import os

chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
proc = subprocess.Popen([
    chrome,
    "--headless=new",
    "--disable-gpu",
    "--remote-debugging-port=9222",
    "http://localhost:3000/detail-produk-roofing-wailing-atap-kr10-760"
])

time.sleep(3)

try:
    tabs_url = "http://127.0.0.1:9222/json"
    req = urllib.request.urlopen(tabs_url)
    tabs = json.loads(req.read().decode())
    print("Tabs found:", len(tabs))
    ws_url = tabs[0]["webSocketDebuggerUrl"]
    print("WS:", ws_url)
finally:
    proc.terminate()
