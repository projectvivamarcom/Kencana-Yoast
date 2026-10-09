const { spawn } = require('child_process');
const fs = require('fs');

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9227',
    '--disable-gpu',
    '--window-size=1440,1200',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9227/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-roofing-wailing-atap-ecosnap' });
    const pws = new WebSocket('ws://127.0.0.1:9227/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    console.log('Navigated, waiting 4s...');
    await new Promise(r => setTimeout(r, 4000));

    // Scroll specifically to technical banner containing "Dirancang"
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const headings = [...document.querySelectorAll('h2')];
        const h = headings.find(el => el.innerText.includes('Dirancang'));
        if (h) {
          h.closest('section').scrollIntoView({behavior: 'instant', block: 'center'});
        } else {
          window.scrollTo(0, 1500);
        }
      })()`
    });
    console.log('Scrolled, waiting 2s...');
    await new Promise(r => setTimeout(r, 2000));

    const ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/rebuild_banner_current.png', Buffer.from(ss.data, 'base64'));
    console.log('Saved rebuild_banner_current.png');

    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}
capture();

