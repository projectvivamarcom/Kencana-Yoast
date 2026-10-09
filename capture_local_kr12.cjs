const { spawn } = require('child_process');
const fs = require('fs');

async function captureLocalBanner(width, height, filename) {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9231',
    '--disable-gpu',
    `--window-size=${width},${height}`,
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9231/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-roofing-wailing-atap-kr12-930' });
    const pws = new WebSocket('ws://127.0.0.1:9231/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('DOM.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 3000));

    // Scroll to technical banner so it is in viewport
    const pos = await psend('Runtime.evaluate', {
      expression: `(() => {
        const sections = Array.from(document.querySelectorAll('section'));
        const banner = sections.find(s => s.innerText.includes('Dilengkapi pula dengan alur') || s.innerText.includes('Gambar Teknis'));
        if (banner) {
          banner.scrollIntoView(true);
          const rect = banner.getBoundingClientRect();
          return { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
        }
        return null;
      })()`,
      returnByValue: true
    });
    console.log('Position after scrollIntoView:', pos.result.value);
    await new Promise(r => setTimeout(r, 1000));

    const box = pos.result.value;
    const screenshot = await psend('Page.captureScreenshot', {
      format: 'png',
      clip: {
        x: Math.max(0, box.left),
        y: Math.max(0, box.top),
        width: box.width,
        height: box.height,
        scale: 1
      }
    });

    fs.writeFileSync(filename, Buffer.from(screenshot.data, 'base64'));
    console.log(`Saved ${filename}`);

    pws.close();
    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}

async function run() {
  await captureLocalBanner(1440, 1000, 'local_kr12_banner_before_desktop.png');
}
run();
