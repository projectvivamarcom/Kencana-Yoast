import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9994;
const tmpDir = path.join(os.tmpdir(), `chrome-cap-${Date.now()}`);

async function capture() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'http://localhost:3000/produk-sub-page-dekoratif-pintu-km/'
  ]);

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 500));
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
          await send('DOM.enable');

          await new Promise(r => setTimeout(r, 2000));

          const evalRes = await send('Runtime.evaluate', {
            expression: `
              (() => {
                const h4s = Array.from(document.querySelectorAll('h4'));
                const targetH4 = h4s.find(h => h.textContent.includes('kelembapan'));
                if (!targetH4) return null;
                // find the parent container card grid
                let el = targetH4.closest('.grid');
                if (!el) el = targetH4.parentElement;
                const rect = el.getBoundingClientRect();
                return {
                  x: Math.max(0, rect.x + window.scrollX - 20),
                  y: Math.max(0, rect.y + window.scrollY - 20),
                  width: rect.width + 40,
                  height: rect.height + 40
                };
              })()
            `,
            returnByValue: true
          });

          const sectionVal = evalRes.result?.value;
          console.log('Section rect:', sectionVal);

          if (sectionVal) {
            const clip = sectionVal;
            const shot = await send('Page.captureScreenshot', {
              clip: {
                x: clip.x,
                y: clip.y,
                width: clip.width,
                height: clip.height,
                scale: 1
              },
              captureBeyondViewport: true
            });

            fs.writeFileSync('C:\\Kencana-Yoast\\frontend\\website\\scratch\\section_shot.png', Buffer.from(shot.data, 'base64'));
            console.log('Saved section_shot.png successfully');
          }

          ws.close();
          chrome.kill();
          process.exit(0);
        };
        break;
      }
    } catch (e) {}
  }
}

capture();
