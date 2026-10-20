const { spawn } = require('child_process');
const fs = require('fs');

async function captureTarget(url, selector, width, height, filename) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9240',
    '--disable-gpu',
    `--window-size=${width},${height}`,
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9240/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url });
    const pws = new WebSocket('ws://127.0.0.1:9240/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 3500));

    const res = await psend('Runtime.evaluate', {
      expression: `(() => {
        const el = document.querySelector('${selector}');
        if (el) {
          el.scrollIntoView({ behavior: 'instant', block: 'start' });
          return { found: true };
        }
        return { found: false };
      })()`,
      returnByValue: true
    });
    console.log(`Scroll to ${selector}:`, res.result.value);
    await new Promise(r => setTimeout(r, 1500));

    const ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filename, Buffer.from(ss.data, 'base64'));
    console.log(`Saved ${filename}`);

    pws.close();
    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
    await new Promise(r => setTimeout(r, 1000));
  }
}

async function run() {
  await captureTarget('http://localhost:3000', 'section.bg-white.py-10, [class*="Kelebihan"], section:nth-of-type(2)', 1366, 768, 'baseline_home_kelebihan_1366.png');
  await captureTarget('http://localhost:3000/detail-produk-roofingwailing-atap-kr3-760', '#Spesifikasi', 1366, 768, 'baseline_kr3_spec_1366.png');
  await captureTarget('http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-cakra', '.grid.grid-cols-1.lg\\:grid-cols-12, [class*="showcase"]', 1366, 768, 'baseline_cakra_showcase_1366.png');
}
run();

