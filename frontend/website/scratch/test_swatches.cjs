const { spawn } = require('child_process');
const fs = require('fs');

async function testSwatches() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9256',
    '--disable-gpu',
    '--window-size=1280,1200',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9256/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-rocky' });
    const pws = new WebSocket('ws://127.0.0.1:9256/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 6000));

    // Scroll to model-viewer
    await psend('Runtime.evaluate', {
      expression: 'document.querySelector("model-viewer").scrollIntoView({ behavior: "instant", block: "center" });'
    });
    await new Promise(r => setTimeout(r, 2000));

    // Click 3rd swatch (Hijau Borneo)
    await psend('Runtime.evaluate', {
      expression: 'document.querySelectorAll(".group button")[2]?.click();'
    });
    await new Promise(r => setTimeout(r, 2000));

    const shot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/genteng_rocky_green_3d.png', Buffer.from(shot.data, 'base64'));
    console.log('Saved genteng_rocky_green_3d.png successfully!');
  } catch (err) {
    console.error('Error in testSwatches:', err);
  } finally {
    chrome.kill();
  }
}
testSwatches();

