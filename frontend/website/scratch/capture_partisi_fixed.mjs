import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721";
const port = 9993;
const tmpDir = path.join(os.tmpdir(), `chrome-partisi-verify-${Date.now()}`);

async function run() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'http://localhost:3000/detail-produk-struktural-rangka-partisi-urunner'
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
    console.error('Could not connect to Chrome WS');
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

  try {
    // 1. U Runner page
    await send('Page.navigate', { url: 'http://localhost:3000/detail-produk-struktural-rangka-partisi-urunner' });
    await new Promise(r => setTimeout(r, 3000));

    // Scroll to Spesifikasi section
    await send('Runtime.evaluate', {
      expression: `
        const el = document.getElementById('Spesifikasi') || document.querySelector('main');
        if (el) {
          el.scrollIntoView({ behavior: 'instant', block: 'start' });
          window.scrollBy(0, -60);
        }
      `
    });
    await new Promise(r => setTimeout(r, 1500));

    const { data: d1 } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'verify_urunner_spec_box.png'), Buffer.from(d1, 'base64'));
    console.log('Captured verify_urunner_spec_box.png');

    // 2. Metal Stud page
    await send('Page.navigate', { url: 'http://localhost:3000/detail-produk-struktural-rangka-partisi-metal-stud' });
    await new Promise(r => setTimeout(r, 3000));

    // Scroll to Spesifikasi section
    await send('Runtime.evaluate', {
      expression: `
        const el = document.getElementById('Spesifikasi') || document.querySelector('main');
        if (el) {
          el.scrollIntoView({ behavior: 'instant', block: 'start' });
          window.scrollBy(0, -60);
        }
      `
    });
    await new Promise(r => setTimeout(r, 1500));

    const { data: d2 } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'verify_metal_stud_spec_box.png'), Buffer.from(d2, 'base64'));
    console.log('Captured verify_metal_stud_spec_box.png');

  } finally {
    ws.close();
    chrome.kill();
  }
}

run();

