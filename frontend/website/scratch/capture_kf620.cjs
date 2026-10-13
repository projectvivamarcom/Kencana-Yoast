const { spawn } = require('child_process');
const fs = require('fs');

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9228',
    '--disable-gpu',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9228/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-struktural-struktural-decking-kf-620' });
    const pws = new WebSocket('ws://127.0.0.1:9228/devtools/page/' + target.targetId);
    let pid = 1;
    const pcbs = new Map();
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 3500));

    await psend('Runtime.evaluate', {
      expression: `
        const headers = Array.from(document.querySelectorAll('h4'));
        const h = headers.find(el => el.textContent.includes('Emboss'));
        if (h) {
          const card = h.closest('.grid');
          if (card) card.scrollIntoView({ behavior: 'instant', block: 'center' });
        }
      `
    });
    await new Promise(r => setTimeout(r, 1500));

    const shot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Kencana-Yoast\\frontend\\website\\scratch\\kf620_showcase_rendered.png', Buffer.from(shot.data, 'base64'));
    console.log('Screenshot saved successfully!');
  } catch(e) {
    console.error('Error during capture:', e);
  } finally {
    chrome.kill();
  }
}
capture();
