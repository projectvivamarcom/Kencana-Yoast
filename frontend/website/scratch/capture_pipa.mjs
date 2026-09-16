import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721";
const port = 9993;
const tmpDir = path.join(os.tmpdir(), `chrome-pipa-${Date.now()}`);

async function run() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'http://localhost:3000/products?cat=pipa-galvanis'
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

  async function capturePage(url, filename, width = 1440, height = 900, isMobile = false) {
    console.log(`Navigating to ${url}...`);
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: isMobile
    });
    if (isMobile) {
      await send('Emulation.setUserAgentOverride', {
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1'
      });
    } else {
      await send('Emulation.setUserAgentOverride', {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      });
    }

    await send('Page.navigate', { url });
    await new Promise(r => setTimeout(r, 2500));

    const { data } = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false
    });

    const outPath = path.join(artifactDir, filename);
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
    console.log(`Saved screenshot: ${filename}`);
  }

  try {
    // 1. Pipa Galvanis Desktop
    await capturePage('http://localhost:3000/products?cat=pipa-galvanis', 'pipa_galvanis_desktop_hero.png', 1440, 900, false);

    // 2. Pipa Galvanis Mobile
    await capturePage('http://localhost:3000/products?cat=pipa-galvanis', 'pipa_galvanis_mobile_hero.png', 390, 844, true);

    // 3. Pipa Galvanis Variants & Inspector (scroll down)
    await capturePage('http://localhost:3000/products?cat=pipa-galvanis#tipe-varian', 'pipa_galvanis_variants_inspector.png', 1440, 900, false);

    // 4. Pipa Galvanis Specifications & SNI
    await capturePage('http://localhost:3000/products?cat=pipa-galvanis#spesifikasi', 'pipa_galvanis_specs_sni.png', 1440, 900, false);

    // 5. Canonical detail route
    await capturePage('http://localhost:3000/detail-produk-struktural-pipa-galvanis', 'pipa_galvanis_canonical_route.png', 1440, 900, false);
  } finally {
    ws.close();
    chrome.kill();
  }
}

run();

