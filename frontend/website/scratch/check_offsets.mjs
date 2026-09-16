import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9996;
const tmpDir = path.join(os.tmpdir(), `chrome-sticky-${Date.now()}`);

async function run() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'http://localhost:3000/detail-produk-roofing-wailing-atap-trimlock'
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 400));
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json`);
        const tabs = await res.json();
        const tab = tabs.find(t => t.url && t.url.includes('detail-produk-roofing-wailing-atap-trimlock'));
        if (tab) {
          wsUrl = tab.webSocketDebuggerUrl;
          break;
        }
      } catch (e) {}
    }

    const WebSocket = (await import('ws')).default;
    const ws = new WebSocket(wsUrl);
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

    await new Promise(r => setTimeout(r, 2500));

    const checkSections = await send('Runtime.evaluate', {
      expression: `(() => {
        const ids = ['Spesifikasi', 'Fitur&Keunggulan', 'Tipe', 'Aksesoris&Penunjang', 'Instalasi'];
        return ids.map(id => {
          const el = document.getElementById(id);
          if (!el) return { id, missing: true };
          const rect = el.getBoundingClientRect();
          return {
            id,
            offsetTop: el.offsetTop,
            rectTop: rect.top,
            pageYOffsetTop: rect.top + window.pageYOffset,
            offsetParent: el.offsetParent?.tagName
          };
        });
      })()`,
      returnByValue: true
    });
    console.log("Sections info:", checkSections.result.value);

    ws.close();
  } finally {
    chrome.kill();
  }
}

run().catch(console.error);

