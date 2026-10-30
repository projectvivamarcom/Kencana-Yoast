const { spawn } = require('child_process');
const fs = require('fs');

async function testCapture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9258',
    '--disable-gpu',
    '--window-size=1280,1200',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9258/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-cakra' });
    const pws = new WebSocket('ws://127.0.0.1:9258/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 6000));

    const evalRes = await psend('Runtime.evaluate', {
      expression: 'Boolean(document.querySelector("model-viewer"))'
    });
    console.log('Has model-viewer:', evalRes);

    await psend('Runtime.evaluate', {
      expression: 'document.querySelector("model-viewer")?.scrollIntoView({ behavior: "instant", block: "center" });'
    });
    await new Promise(r => setTimeout(r, 2000));

    const shot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/test_mv_cakra.png', Buffer.from(shot.data, 'base64'));
    console.log('Saved test_mv_cakra.png');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}
testCapture();

