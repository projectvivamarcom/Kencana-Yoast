const { spawn } = require('child_process');
const fs = require('fs');

async function testCapture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9250;
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--disable-gpu',
    '--window-size=1440,1200',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-tora-tora' });
    const pws = new WebSocket(`ws://127.0.0.1:${port}/devtools/page/` + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 4500));

    // Get model-viewer camera orbit
    const res = await psend('Runtime.evaluate', {
      expression: '(() => { const mv = document.querySelector("model-viewer"); return mv ? { orbit: mv.cameraOrbit, target: mv.cameraTarget, fov: mv.fieldOfView } : null; })()',
      returnByValue: true
    });
    console.log('Model viewer state:', res.result?.value);

    // Let's set model-viewer to front cross section view
    // theta=0deg (front), phi=90deg (level), radius=auto
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const mv = document.querySelector('model-viewer');
        if (mv) {
          mv.cameraOrbit = '0deg 90deg auto';
          mv.jumpCameraToGoal();
        }
      })()`
    });
    await new Promise(r => setTimeout(r, 1000));

    // Capture model-viewer screenshot
    const evalClip = await psend('Runtime.evaluate', {
      expression: `(() => {
        const mv = document.querySelector('model-viewer');
        if (!mv) return null;
        const rect = mv.getBoundingClientRect();
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scale: 1 };
      })()`,
      returnByValue: true
    });
    console.log('Model viewer rect:', evalClip.result?.value);

    if (evalClip.result?.value) {
      const clip = evalClip.result.value;
      const ss = await psend('Page.captureScreenshot', { format: 'png', clip });
      fs.writeFileSync('scratch/tora_mv_front.png', Buffer.from(ss.data, 'base64'));
      console.log('Saved scratch/tora_mv_front.png');
    }

    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}
testCapture().catch(console.error);
