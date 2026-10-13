const { spawn } = require('child_process');
const fs = require('fs');

async function run() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9251;
  const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, 'about:blank']);
  await new Promise(r => setTimeout(r, 1500));
  try {
    const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1; const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-struktural-baja-berat-wide-flange' });
    const pws = new WebSocket(`ws://127.0.0.1:${port}/devtools/page/` + target.targetId);
    let pid = 1; const pcbs = new Map();
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await psend('Emulation.setDeviceMetricsOverride', { width: 1280, height: 950, deviceScaleFactor: 1, mobile: false });
    await new Promise(r => setTimeout(r, 3500));

    // Scroll to #Spesifikasi
    await psend('Runtime.evaluate', {
      expression: `
        const el = document.getElementById('Spesifikasi');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      `
    });
    await new Promise(r => setTimeout(r, 2000));

    const shot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/wf_spec_card_shot.png', Buffer.from(shot.data, 'base64'));
    console.log('Saved scratch/wf_spec_card_shot.png');
  } finally {
    chrome.kill();
  }
}
run();
