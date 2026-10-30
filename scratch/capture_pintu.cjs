const { spawn } = require('child_process');
const fs = require('fs');

async function capturePintu() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9248',
    '--disable-gpu',
    '--window-size=1366,768',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9248/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9248/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    for (const p of ['detail-produk-dekoratif-pintu-ruangan', 'produk-sub-page-dekoratif-pintu-km']) {
      await psend('Page.navigate', { url: 'http://localhost:3000/' + p });
      await new Promise(r => setTimeout(r, 1500));

      await psend('Runtime.evaluate', {
        expression: `(() => {
          const s = Array.from(document.querySelectorAll('section')).find(sec => sec.textContent.includes('Pintu'));
          if (s) s.scrollIntoView({ behavior: 'instant', block: 'center' });
        })()`
      });
      await new Promise(r => setTimeout(r, 500));

      const ss = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`scratch/${p}_viewport.png`, Buffer.from(ss.data, 'base64'));
      console.log('Saved ' + p);
    }

    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}
capturePintu();

