const { spawn } = require('child_process');
const fs = require('fs');

async function testAngles() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9261',
    '--disable-gpu',
    '--window-size=1200,1000',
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

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-cakra' });
    const pws = new WebSocket('ws://127.0.0.1:9261/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 6000));

    const thetas = [-135, -90, -45, 0, 45, 90, 135, 180];
    for (const th of thetas) {
      const res = await psend('Runtime.evaluate', {
        expression: `
          (async () => {
            const mv = document.querySelector('model-viewer');
            if (!mv) return null;
            mv.cameraOrbit = '${th}deg 55deg auto';
            mv.jumpCameraToGoal();
            await new Promise(r => setTimeout(r, 300));
            return mv.toDataURL('image/png');
          })()
        `,
        awaitPromise: true
      });

      if (res.result && res.result.value) {
        const b64 = res.result.value.replace(/^data:image\/png;base64,/, '');
        fs.writeFileSync(`frontend/website/scratch/theta_${th}.png`, Buffer.from(b64, 'base64'));
      }
    }
    console.log('Saved all theta angles!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}
testAngles();

