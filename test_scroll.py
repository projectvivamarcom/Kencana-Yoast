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
    "--window-size=1280,800",
    "--remote-debugging-port=9222",
    "http://localhost:3000/detail-produk-roofing-wailing-atap-kr10-760"
])

time.sleep(3)

try:
    tabs_url = "http://127.0.0.1:9222/json"
    req = urllib.request.urlopen(tabs_url)
    tabs = json.loads(req.read().decode())
    target_tab = None
    for t in tabs:
        if "kr10-760" in t.get("url", ""):
            target_tab = t
            break
    if not target_tab:
        target_tab = tabs[0]
    
    # We can connect using simple websocket client in python!
    import socket
    ws_url = target_tab["webSocketDebuggerUrl"]
    print("Connecting to:", ws_url)
finally:
    proc.terminate()
