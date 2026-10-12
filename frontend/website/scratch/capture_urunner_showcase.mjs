import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/90175a9a-6deb-4aa8-ab09-dcdeae92ce54";
const port = 9994;
const tmpDir = path.join(os.tmpdir(), `chrome-urunner-${Date.now()}`);

async function run() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,1100',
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
    await send('Page.navigate', { url: 'http://localhost:3000/detail-produk-struktural-rangka-partisi-urunner' });
    await new Promise(r => setTimeout(r, 3000));

    // Scroll directly to the showcase section (the 3 cards)
    await send('Runtime.evaluate', {
      expression: `
        const el = document.querySelector('.bg-\\\\[\\\\#F8F9FA\\\\]') || document.querySelector('section');
        if (el) {
          el.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
      `
    });
    await new Promise(r => setTimeout(r, 1500));

    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(artifactDir, 'urunner_showcase_section_new.png'), Buffer.from(data, 'base64'));
    console.log('Successfully captured urrunner_showcase_section_new.png');
  } finally {
    ws.close();
    chrome.kill();
  }
}

run();
