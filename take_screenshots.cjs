const { spawn } = require('child_process');
const fs = require('fs');

async function capture() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9261',
    '--disable-gpu',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9261/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const pages = [
      { name: 'cakra', url: 'http://127.0.0.1:3000/detail-produk-roofing-wailing-genteng-genteng-cakra' },
      { name: 'klasik', url: 'http://127.0.0.1:3000/detail-produk-roofing-wailing-genteng-genteng-klasik' },
      { name: 'rocky', url: 'http://127.0.0.1:3000/detail-produk-roofing-wailing-genteng-genteng-rocky' },
      { name: 'toratora', url: 'http://127.0.0.1:3000/detail-produk-roofing-wailing-genteng-genteng-tora-tora' },
      { name: 'nok_genteng', url: 'http://127.0.0.1:3000/detail-produk-struktural-atap-nok-genteng' }
    ];

    for (const page of pages) {
      const target = await send('Target.createTarget', { url: page.url });
      const pws = new WebSocket('ws://127.0.0.1:9261/devtools/page/' + target.targetId);
      const pcbs = new Map();
      let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

      await psend('Page.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 2500));

      await psend('Runtime.evaluate', {
        expression: `window.scrollTo(0, 750);`
      });
      await new Promise(r => setTimeout(r, 1000));

      const shot = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`frontend/website/scratch/shot_${page.name}.png`, Buffer.from(shot.data, 'base64'));
      console.log(`Saved shot_${page.name}.png`);
      await send('Target.closeTarget', { targetId: target.targetId });
    }
  } finally {
    chrome.kill();
  }
}
capture().catch(console.error);
