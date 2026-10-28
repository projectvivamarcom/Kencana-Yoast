import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9998;
const tmpDir = path.join(os.tmpdir(), `chrome-test3-${Date.now()}`);

async function run() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'http://localhost:3000/detail-produk-roofing-wailing-atap-atap-lengkung'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 500));
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json`);
        const tabs = await res.json();
        const tab = tabs.find(t => t.url && t.url.includes('detail-produk-roofing-wailing-atap-atap-lengkung'));
        if (tab) {
          wsUrl = tab.webSocketDebuggerUrl;
          break;
        }
      } catch (e) {}
    }

    const WebSocket = (await import('ws')).default;
    const ws = new WebSocket(wsUrl);
    await new Promise(res => ws.on('open', res));

    let msgId = 1;
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        const handler = (data) => {
          const res = JSON.parse(data.toString());
          if (res.id === id) {
            ws.off('message', handler);
            if (res.error) reject(res.error);
            else resolve(res.result);
          }
        };
        ws.on('message', handler);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await new Promise(r => setTimeout(r, 3000));

    // Scroll to Aksesoris (matching user's Image 1)
    await send('Runtime.evaluate', {
      expression: `(() => {
        const acc = document.getElementById('Aksesoris&Penunjang');
        acc.scrollIntoView({ block: 'start' });
      })()`
    });
    await new Promise(r => setTimeout(r, 600));
    let shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/shot_aksesoris_clean.png', Buffer.from(shot.data, 'base64'));

    // Scroll to Footer (matching user's Image 2)
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));
    shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/shot_footer_clean.png', Buffer.from(shot.data, 'base64'));

    console.log('Screenshots saved!');
    ws.close();
  } finally {
    chrome.kill();
  }
}

run().catch(console.error);

