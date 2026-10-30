const { spawn } = require('child_process');
const fs = require('fs');

async function test() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9271',
    '--disable-gpu',
    '--window-size=1280,1200',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  try {
    const v = await (await fetch('http://127.0.0.1:9271/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const pages = [
      { name: 'louvre', url: 'http://127.0.0.1:3000/produk-sub-page-dekoratif-louvre' },
      { name: 'ceiling', url: 'http://127.0.0.1:3000/produk-sub-page-dekoratif-ceilling' }
    ];

    for (const page of pages) {
      const target = await send('Target.createTarget', { url: page.url });
      const pws = new WebSocket('ws://127.0.0.1:9271/devtools/page/' + target.targetId);
      const pcbs = new Map();
      let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

      await psend('Page.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 3000));

      await psend('Runtime.evaluate', {
        expression: `(() => {
          const el = document.querySelector('[class*="border-y"]');
          if (el) el.scrollIntoView({ block: 'center' });
        })()`
      });
      await new Promise(r => setTimeout(r, 1200));

      const shot = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`frontend/website/scratch/shot_${page.name}_fixed.png`, Buffer.from(shot.data, 'base64'));
      console.log(`Saved shot_${page.name}_fixed.png`);
      await send('Target.closeTarget', { targetId: target.targetId });
    }
  } finally {
    chrome.kill();
  }
}
test().catch(console.error);
