import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721";
const port = 9994;
const tmpDir = path.join(os.tmpdir(), `chrome-modal-${Date.now()}`);

async function captureModal() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'http://localhost:3000/detail-produk-dekoratif-pintu-ruangan/'
  ]);

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 400));
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const tabs = await res.json();
      const tab = tabs.find(t => t.url && t.url.includes('localhost:3000'));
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
          await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
          await send('Page.navigate', { url: 'http://localhost:3000/detail-produk-dekoratif-pintu-ruangan/' });
          await new Promise(r => setTimeout(r, 2000));

          // Click button with aria-label="Buka Gambar Teknis Pintu"
          await send('Runtime.evaluate', {
            expression: `
              const btn = document.querySelector('button[aria-label="Buka Gambar Teknis Pintu"]') ||
                          Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Gambar Teknis'));
              if (btn) btn.click();
            `
          });
          await new Promise(r => setTimeout(r, 800));

          const shot = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(artifactDir, 'pintu_ruangan_template_modal.png'), Buffer.from(shot.data, 'base64'));
          console.log('Saved pintu_ruangan_template_modal.png successfully!');

          ws.close();
          chrome.kill();
          process.exit(0);
        };
        break;
      }
    } catch (e) {}
  }
}

captureModal();

