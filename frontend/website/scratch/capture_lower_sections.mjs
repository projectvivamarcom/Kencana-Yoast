import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721";
const port = 9995;
const tmpDir = path.join(os.tmpdir(), `chrome-lower-${Date.now()}`);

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

  try {
    // Scroll down to project banner & expanding cards
    await send('Runtime.evaluate', {
      expression: 'window.scrollTo(0, 950)'
    });
    await new Promise(r => setTimeout(r, 1000));

    const { data: d1 } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'pendukung_hub_section2_3.png'), Buffer.from(d1, 'base64'));

    // On Talang page: scroll to components and specs
    await send('Page.navigate', { url: 'http://localhost:3000/products?cat=talang' });
    await new Promise(r => setTimeout(r, 2000));
    await send('Runtime.evaluate', {
      expression: 'window.scrollTo(0, 750)'
    });
    await new Promise(r => setTimeout(r, 1000));
    const { data: d2 } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'pendukung_talang_components_specs.png'), Buffer.from(d2, 'base64'));

    // On Baut page: scroll to variants and specs
    await send('Page.navigate', { url: 'http://localhost:3000/products?cat=baut' });
    await new Promise(r => setTimeout(r, 2000));
    await send('Runtime.evaluate', {
      expression: 'window.scrollTo(0, 700)'
    });
    await new Promise(r => setTimeout(r, 1000));
    const { data: d3 } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'pendukung_baut_variants_specs.png'), Buffer.from(d3, 'base64'));

    // On Insulasi page: scroll to variants and specs
    await send('Page.navigate', { url: 'http://localhost:3000/products?cat=insulasi' });
    await new Promise(r => setTimeout(r, 2000));
    await send('Runtime.evaluate', {
      expression: 'window.scrollTo(0, 700)'
    });
    await new Promise(r => setTimeout(r, 1000));
    const { data: d4 } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'pendukung_insulasi_variants_specs.png'), Buffer.from(d4, 'base64'));
  } finally {
    ws.close();
    chrome.kill();
  }
}

run();

