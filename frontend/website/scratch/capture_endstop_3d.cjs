const { spawn } = require('child_process');
const fs = require('fs');

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9232',
    '--disable-gpu',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9232/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-struktural-struktural-decking-endstop' });
    const pws = new WebSocket('ws://127.0.0.1:9232/devtools/page/' + target.targetId);
    let pid = 1;
    const pcbs = new Map();
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 2500));

    const evalRes = await psend('Runtime.evaluate', {
      expression: '(() => { const el = document.querySelector("#Spesifikasi"); return el ? el.getBoundingClientRect().top + window.scrollY : 2000; })()'
    });
    console.log('Spesifikasi top:', evalRes.result.value);

    await psend('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${evalRes.result.value - 60}, behavior: 'instant' });`
    });
    // Wait for model-viewer to load and auto-rotate
    await new Promise(r => setTimeout(r, 3500));

    const shot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/current_endstop_3d.png', Buffer.from(shot.data, 'base64'));
    console.log('Saved 3D shot successfully!');

    await send('Target.closeTarget', { targetId: target.targetId });
  } finally {
    chrome.kill();
  }
}

capture().catch(console.error);

