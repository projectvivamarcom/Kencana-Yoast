const { spawn } = require('child_process');
const fs = require('fs');

async function captureByText(url, searchStr, width, height, filename) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9242',
    '--disable-gpu',
    `--window-size=${width},${height}`,
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9242/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url });
    const pws = new WebSocket('ws://127.0.0.1:9242/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 4000));

    // Close any popup if exists
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const close = btns.find(b => b.innerHTML.includes('svg') || b.getAttribute('aria-label') === 'Close');
        if (close) close.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 500));

    const res = await psend('Runtime.evaluate', {
      expression: `(() => {
        const all = Array.from(document.querySelectorAll('h1, h2, h3, h4, div, section, p, button, nav'));
        const el = all.find(e => e.textContent && e.textContent.includes('${searchStr}'));
        if (el) {
          el.scrollIntoView({ behavior: 'instant', block: 'start' });
          return { found: true, tag: el.tagName, text: el.textContent.trim().slice(0, 30) };
        }
        return { found: false };
      })()`,
      returnByValue: true
    });
    console.log(`Scroll for "${searchStr}":`, res.result ? res.result.value : res);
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
  await captureByText('http://localhost:3000/detail-produk-roofingwailing-atap-kr3-760', 'Spesifikasi', 1366, 768, 'test_kr3_spec_1366.png');
  await captureByText('http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-cakra', 'Daya Tampung', 1366, 768, 'test_cakra_showcase_1366.png');
}
run();

