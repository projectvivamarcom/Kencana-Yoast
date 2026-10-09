const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function main() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9333;
  
  const chromeProc = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
    '--window-size=1280,800',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch(`http://127.0.0.1:${port}/json/version`);
    const versionData = await listRes.json();
    const wsUrl = versionData.webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    let msgId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && pending.has(data.id)) {
        pending.get(data.id)(data.result);
        pending.delete(data.id);
      }
    };

    await new Promise(r => ws.onopen = r);

    function send(method, params = {}) {
      return new Promise((resolve) => {
        const id = msgId++;
        pending.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    // Create a target
    const { targetId } = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-roofing-wailing-atap-kr10-760' });
    
    // Connect to target
    const targetWsRes = await fetch(`http://127.0.0.1:${port}/json`);
    const targets = await targetWsRes.json();
    const pageTarget = targets.find(t => t.id === targetId);

    const pageWs = new WebSocket(pageTarget.webSocketDebuggerUrl);
    const pagePending = new Map();
    let pageMsgId = 1;
    pageWs.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && pagePending.has(data.id)) {
        pagePending.get(data.id)(data.result);
        pagePending.delete(data.id);
      }
    };
    await new Promise(r => pageWs.onopen = r);

    function sendPage(method, params = {}) {
      return new Promise((resolve) => {
        const id = pageMsgId++;
        pagePending.set(id, resolve);
        pageWs.send(JSON.stringify({ id, method, params }));
      });
    }

    await sendPage('Page.enable');
    await sendPage('DOM.enable');

    // Wait for page load
    await new Promise(r => setTimeout(r, 4000));

    // Find technical banner and scroll it into view
    const evalRes = await sendPage('Runtime.evaluate', {
      expression: `
        (() => {
          const el = document.querySelector('section.border-y') || Array.from(document.querySelectorAll('section')).find(s => s.textContent.includes('Gambar Teknis') || s.textContent.includes('alur pengaman'));
          if (el) {
            el.scrollIntoView({ block: 'center' });
            const rect = el.getBoundingClientRect();
            return { found: true, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
          }
          return { found: false };
        })()
      `,
      returnByValue: true
    });

    console.log('Eval result:', evalRes);

    await new Promise(r => setTimeout(r, 1000));

    // Take screenshot
    const shot = await sendPage('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(shot.data, 'base64');
    fs.writeFileSync('banner_viewport.png', buffer);
    console.log('Saved banner_viewport.png, size:', buffer.length);

    pageWs.close();
    ws.close();
  } finally {
    chromeProc.kill();
  }
}

main().catch(console.error);
