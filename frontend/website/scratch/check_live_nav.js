import { spawn } from 'child_process';
import os from 'os';
import path from 'path';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9996;
const tmpDir = path.join(os.tmpdir(), `chrome-live5-${Date.now()}`);

async function run() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-atap-lengkung/'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 500));
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json`);
        const tabs = await res.json();
        const tab = tabs.find(t => t.url && t.url.includes('kencanaindonesia.co.id'));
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

    await new Promise(r => setTimeout(r, 4000));

    for (const top of [0, 1500, 2500, 3200, 4000, 5000]) {
      await send('Runtime.evaluate', {
        expression: `window.scrollTo({ top: ${top}, behavior: 'instant' });`
      });
      await new Promise(r => setTimeout(r, 400));
      const res = await send('Runtime.evaluate', {
        expression: `(() => {
          const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Spesifikasi'));
          const nav = btn?.closest('nav') || btn?.parentElement;
          const rect = nav?.getBoundingClientRect();
          const specCard = document.querySelector('div[style*="radial-gradient"]');
          const specCardRect = specCard?.getBoundingClientRect();
          return {
            scrollY: window.scrollY,
            nav: rect ? { top: Math.round(rect.top), bottom: Math.round(rect.bottom) } : null,
            specCard: specCardRect ? { top: Math.round(specCardRect.top), bottom: Math.round(specCardRect.bottom) } : null
          };
        })()`,
        returnByValue: true
      });
      console.log(`Scroll ${top}:`, res.result?.value);
    }

    ws.close();
  } finally {
    chrome.kill();
  }
}

run().catch(console.error);

