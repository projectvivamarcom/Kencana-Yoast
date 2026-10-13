const { spawn } = require('child_process');
const fs = require('fs');

async function testViews() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9249;
  const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, 'about:blank']);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-struktural-rangka-atap-shadow-line' });
    const pws = new WebSocket(`ws://127.0.0.1:${port}/devtools/page/` + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 4500));

    // Wait for model-viewer to finish loading
    await psend('Runtime.evaluate', {
      expression: `
        new Promise((resolve) => {
          const mv = document.querySelector('model-viewer');
          if (!mv) return resolve('No model-viewer');
          if (mv.loaded) return resolve('Loaded');
          mv.addEventListener('load', () => resolve('Loaded'), { once: true });
          setTimeout(() => resolve('Timeout'), 5000);
        })
      `,
      awaitPromise: true
    });

    const configs = [
      { name: 'zoom_step', orbit: '60deg 75deg 60%', target: 'auto auto auto' },
      { name: 'macro_front', orbit: '20deg 60deg 45%', target: 'auto auto auto' },
      { name: 'side_z', orbit: '85deg 85deg 50%', target: 'auto auto auto' }
    ];

    for (const cfg of configs) {
      const res = await psend('Runtime.evaluate', {
        expression: `
          (async () => {
            const mv = document.querySelector('model-viewer');
            if (!mv) return null;
            mv.setAttribute('camera-orbit', '${cfg.orbit}');
            if (mv.jumpCameraToGoal) mv.jumpCameraToGoal();
            await new Promise(r => setTimeout(r, 1000));
            return mv.toDataURL('image/png');
          })()
        `,
        awaitPromise: true,
        returnByValue: true
      });

      if (res.result.value && res.result.value.startsWith('data:image/png')) {
        const base64 = res.result.value.replace(/^data:image\/png;base64,/, '');
        const outPath = `frontend/website/scratch/shadow_line_${cfg.name}.png`;
        fs.writeFileSync(outPath, Buffer.from(base64, 'base64'));
        console.log(`Saved: ${outPath}`);
      }
    }
  } finally {
    chrome.kill();
  }
}
testViews().catch(console.error);

