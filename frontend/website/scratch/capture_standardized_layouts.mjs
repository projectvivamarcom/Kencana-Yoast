import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721";
const port = 9993;
const tmpDir = path.join(os.tmpdir(), `chrome-test-${Date.now()}`);

const pagesToCapture = [
  { url: 'http://localhost:3000/produk-sub-page-dekoratif-louvre', name: 'verify_louvre_standardized.png' },
  { url: 'http://localhost:3000/detail-produk-dekoratif-para-para', name: 'verify_parapara_standardized.png' },
  { url: 'http://localhost:3000/detail-produk-dekoratif-pintu-ruangan', name: 'verify_pintu_standardized.png' }
];

async function capture() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,1100'
  ]);

  try {
    await new Promise(r => setTimeout(r, 1500));
    const WebSocket = (await import('ws')).default;

    for (const item of pagesToCapture) {
      console.log(`Navigating to ${item.url}...`);
      // Open new tab or navigate
      const newTabRes = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(item.url)}`, { method: 'PUT' });
      const tab = await newTabRes.json();
      const ws = new WebSocket(tab.webSocketDebuggerUrl);

      await new Promise(resolve => ws.on('open', resolve));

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

      await send('Page.enable');
      await new Promise(r => setTimeout(r, 2500));

      // Scroll into Spesifikasi section
      await send('Runtime.evaluate', {
        expression: `(() => {
          const spec = document.getElementById('Spesifikasi') || document.querySelector('main');
          if (spec) {
            spec.scrollIntoView({ behavior: 'instant', block: 'start' });
          }
        })()`
      });
      await new Promise(r => setTimeout(r, 1000));

      const screenshot = await send('Page.captureScreenshot', { format: 'png' });
      const outPath = path.join(artifactDir, item.name);
      fs.writeFileSync(outPath, Buffer.from(screenshot.data, 'base64'));
      console.log(`Saved screenshot to ${outPath}`);

      ws.close();
      await fetch(`http://127.0.0.1:${port}/json/close/${tab.id}`);
    }
  } catch (err) {
    console.error("Error capturing:", err);
  } finally {
    chrome.kill();
  }
}

capture().catch(console.error);
