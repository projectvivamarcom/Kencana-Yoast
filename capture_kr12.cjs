const { spawn } = require('child_process');
const fs = require('fs');

async function captureKR12(url, width, height, filename) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9234',
    '--disable-gpu',
    `--window-size=${width},${height}`,
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9234/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url });
    const pws = new WebSocket('ws://127.0.0.1:9234/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 4000));

    // Scroll to the technical banner section
    const res = await psend('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.innerText && b.innerText.includes('Gambar Teknis'));
        if (btn) {
          const sec = btn.closest('section');
          if (sec) {
            sec.scrollIntoView({behavior: 'instant', block: 'center'});
            return { found: true, text: sec.innerText };
          }
        }
        return { found: false };
      })()`,
      returnByValue: true
    });
    console.log('Scroll result:', res.result.value);
    await new Promise(r => setTimeout(r, 2000));

    const ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filename, Buffer.from(ss.data, 'base64'));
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
  await captureKR12('http://localhost:3000/detail-produk-roofing-wailing-atap-kr12-930', 1440, 1000, 'rebuild_kr12_current_desktop.png');
}
run();
