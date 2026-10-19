import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const port = 9994;
const tmpDir = path.join(os.tmpdir(), 'chrome-airclad-' + Date.now());

async function run() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=' + port,
    '--user-data-dir=' + tmpDir,
    '--window-size=1280,900',
    'http://localhost:3000/detail-produk-roofing-wailing-atap-airclad'
  ]);

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 500));
    try {
      const res = await fetch('http://127.0.0.1:' + port + '/json');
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
          await new Promise(r => setTimeout(r, 3000));
          await send('Runtime.evaluate', { 
            expression: `
              const el = Array.from(document.querySelectorAll('h4')).find(h => h.textContent.includes('Melindungi Dinding'));
              if (el) {
                el.scrollIntoView({ behavior: 'instant', block: 'center' });
              } else {
                window.scrollTo(0, 1600);
              }
            `
          });
          await new Promise(r => setTimeout(r, 1000));
          
          const ss = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync('frontend/website/scratch/airclad_cards_scrolled_ok.png', Buffer.from(ss.data, 'base64'));
          console.log('SCREENSHOT_SAVED');
          chrome.kill();
          process.exit(0);
        };
        break;
      }
    } catch (e) {}
  }
}
run();

