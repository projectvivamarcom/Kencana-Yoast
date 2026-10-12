const { spawn } = require('child_process');
const fs = require('fs');

async function capturePages() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9222/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const pages = [
      { url: 'http://localhost:3000/detail-produk-struktural-baja-berat-kanalum', out: 'c:/Kencana-Yoast/frontend/website/scratch/shot_kanalum.png' },
      { url: 'http://localhost:3000/detail-produk-struktural-rangka-atap-kanal-c', out: 'c:/Kencana-Yoast/frontend/website/scratch/shot_kanal_c.png' }
    ];

    for (const p of pages) {
      console.log('Navigating to', p.url);
      const target = await send('Target.createTarget', { url: p.url });
      const pws = new WebSocket('ws://127.0.0.1:9222/devtools/page/' + target.targetId);
      const pcbs = new Map();
      let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

      await psend('Page.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 2500));

      await psend('Runtime.evaluate', {
        expression: 'document.querySelector(".grid")?.scrollIntoView({behavior: "instant", block: "center"});'
      });
      await new Promise(r => setTimeout(r, 1200));

      const ss = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(p.out, Buffer.from(ss.data, 'base64'));
      console.log('Saved', p.out);
      pws.close();
    }

    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}

capturePages();
