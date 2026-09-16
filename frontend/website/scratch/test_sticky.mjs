import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721";
const port = 9995;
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

    if (!wsUrl) {
      console.error("Failed to connect to Chrome tab");
      return;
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

    // Wait for page to render
    await new Promise(r => setTimeout(r, 2500));

    // Scroll down by 3200px (into Spesifikasi / Fitur & Keunggulan)
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: 3200, behavior: 'instant' }); window.scrollY;`
    });
    await new Promise(r => setTimeout(r, 800));

    // Check sticky nav position after scroll
    const evalAfter = await send('Runtime.evaluate', {
      expression: `(() => {
        const nav = document.querySelector('nav[aria-label="Navigasi Sub Produk"]');
        if (!nav) return { error: 'nav not found' };
        const rect = nav.getBoundingClientRect();
        return {
          top: rect.top,
          bottom: rect.bottom,
          position: window.getComputedStyle(nav).position,
          scrollY: window.scrollY,
          activeItem: document.querySelector('nav[aria-label="Navigasi Sub Produk"] button.font-extrabold')?.innerText
        };
      })()`,
      returnByValue: true
    });
    console.log("After scroll (3200px):", evalAfter.result.value);

    // Capture screenshot
    const screenshot = await send('Page.captureScreenshot', {
      format: 'png'
    });

    const outPath = path.join(artifactDir, 'sticky_nav_scroll_test_3200.png');
    fs.writeFileSync(outPath, Buffer.from(screenshot.data, 'base64'));
    console.log("Screenshot saved to", outPath);

    ws.close();
  } finally {
    chrome.kill();
  }
}

run().catch(console.error);

