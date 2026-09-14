import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721";
const port = 9994;
const tmpDir = path.join(os.tmpdir(), `chrome-pendukung-${Date.now()}`);

async function run() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'http://localhost:3000/produk-pendukung'
  ]);

  let wsUrl = null;
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 400));
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const tabs = await res.json();
      const tab = tabs.find(t => t.url && t.url.includes('localhost:3000'));
      if (tab) {
        wsUrl = tab.webSocketDebuggerUrl;
        break;
      }
    } catch (e) {}
  }

  if (!wsUrl) {
    console.error('Could not connect to Chrome');
    chrome.kill();
    return;
  }

  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.addEventListener('open', r));

  let id = 1;
  const send = (method, params = {}) => new Promise((resolve) => {
    const msgId = id++;
    const handler = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id === msgId) {
        ws.removeEventListener('message', handler);
        resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });

  await send('Page.enable');
  await send('DOM.enable');

  const capturePage = async (url, filename, width = 1440, height = 900) => {
    console.log(`Navigating to ${url}...`);
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768
    });
    await send('Page.navigate', { url });
    await new Promise(r => setTimeout(r, 2000));

    const { data } = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false
    });

    const outPath = path.join(artifactDir, filename);
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
    console.log(`Captured ${filename} (${width}x${height})`);
  };

  try {
    // 1. Hub Desktop & Mobile
    await capturePage('http://localhost:3000/produk-pendukung', 'pendukung_hub_desktop.png', 1440, 900);
    await capturePage('http://localhost:3000/produk-pendukung', 'pendukung_hub_mobile.png', 390, 844);

    // 2. Talang Desktop & Mobile
    await capturePage('http://localhost:3000/products?cat=talang', 'pendukung_talang_desktop.png', 1440, 900);
    await capturePage('http://localhost:3000/products?cat=talang', 'pendukung_talang_mobile.png', 390, 844);

    // 3. Baut Desktop & Mobile
    await capturePage('http://localhost:3000/products?cat=baut', 'pendukung_baut_desktop.png', 1440, 900);
    await capturePage('http://localhost:3000/products?cat=baut', 'pendukung_baut_mobile.png', 390, 844);

    // 4. Insulasi Desktop & Mobile
    await capturePage('http://localhost:3000/products?cat=insulasi', 'pendukung_insulasi_desktop.png', 1440, 900);
    await capturePage('http://localhost:3000/products?cat=insulasi', 'pendukung_insulasi_mobile.png', 390, 844);

    // 5. Canonical Talang
    await capturePage('http://localhost:3000/detail-produk-pendukung-talang', 'pendukung_talang_canonical.png', 1440, 900);
  } finally {
    ws.close();
    chrome.kill();
  }
}

run();

