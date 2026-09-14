import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9992;
const tmpDir = path.join(os.tmpdir(), `chrome-crop-${Date.now()}`);

async function measure() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1920,1080',
    'about:blank'
  ]);

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 400));
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const tabs = await res.json();
      const tab = tabs.find(t => t.type === 'page');
      if (tab) {
        const ws = new WebSocket(tab.webSocketDebuggerUrl);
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

        ws.onopen = async () => {
          await send('Page.enable');
          await send('Runtime.enable');

          // Load image and analyze via canvas
          const result = await send('Runtime.evaluate', {
            expression: `
              (async () => {
                const img = new Image();
                img.src = 'http://localhost:3000/assets/pintu/ruangan-classic/detil-produk-pintu-ruangan-1.webp';
                await new Promise((resolve, reject) => {
                  img.onload = resolve;
                  img.onerror = reject;
                });
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                return {
                  width: img.naturalWidth,
                  height: img.naturalHeight
                };
              })()
            `,
            awaitPromise: true,
            returnByValue: true
          });

          console.log('Image dimensions:', result.value);
          ws.close();
          chrome.kill();
          process.exit(0);
        };
        break;
      }
    } catch (e) {}
  }
}

measure();

