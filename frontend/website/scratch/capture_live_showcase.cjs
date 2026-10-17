const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function capturePages() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9265',
    '--disable-gpu',
    '--window-size=1280,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9265/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const pages = [
      { name: 'tora-tora', url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-tora-tora' },
      { name: 'cakra', url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-cakra' },
      { name: 'klasik', url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-klasik' },
      { name: 'rocky', url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-rocky' }
    ];

    for (const pg of pages) {
      console.log('Capturing:', pg.name);
      const target = await send('Target.createTarget', { url: pg.url });
      const pws = new WebSocket('ws://127.0.0.1:9265/devtools/page/' + target.targetId);
      const pcbs = new Map();
      let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

      await psend('Page.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 4000));

      await psend('Runtime.evaluate', {
        expression: `(() => {
          const el = document.querySelector('div.grid.grid-cols-1.lg\\\\:grid-cols-12') || document.querySelector('[class*=\"border-y\"]');
          if (el) {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
          }
        })()`
      });
      await new Promise(r => setTimeout(r, 1500));

      const shot = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(__dirname, 'live_showcase_' + pg.name + '.png'), Buffer.from(shot.data, 'base64'));
      console.log('Saved live_showcase_' + pg.name + '.png');
      pws.close();
    }
    ws.close();
  } catch (err) {
    console.error('Error in capturePages:', err);
  } finally {
    chrome.kill();
  }
}

capturePages().catch(console.error);
