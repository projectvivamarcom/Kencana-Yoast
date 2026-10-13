const { spawn } = require('child_process');
const fs = require('fs');

async function getSnapshots(url, views, outFilePrefix) {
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

    const target = await send('Target.createTarget', { url });
    const pws = new WebSocket(`ws://127.0.0.1:${port}/devtools/page/` + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 3500));

    // Wait for model-viewer to finish loading
    const loadResult = await psend('Runtime.evaluate', {
      expression: `
        new Promise((resolve) => {
          const mv = document.querySelector('model-viewer');
          if (!mv) return resolve('No model-viewer');
          if (mv.loaded) return resolve('Loaded');
          mv.addEventListener('load', () => resolve('Loaded'), { once: true });
          setTimeout(() => resolve('Timeout'), 8000);
        })
      `,
      awaitPromise: true,
      returnByValue: true
    });
    console.log('ModelViewer load state:', loadResult.result?.value);

    // Also take a page screenshot around the 3D viewer section
    const fullScreenshot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`scratch/${outFilePrefix}_page.png`, Buffer.from(fullScreenshot.data, 'base64'));
    console.log(`Saved page screenshot to scratch/${outFilePrefix}_page.png`);

    for (let i = 0; i < views.length; i++) {
      const view = views[i];
      const res = await psend('Runtime.evaluate', {
        expression: `
          (async () => {
            const mv = document.querySelector('model-viewer');
            if (!mv) return null;
            if ('${view.orbit}') {
              mv.cameraOrbit = '${view.orbit}';
              mv.jumpCameraToGoal();
            }
            await new Promise(r => setTimeout(r, 1000));
            return mv.toDataURL('image/png');
          })()
        `,
        awaitPromise: true,
        returnByValue: true
      });

      if (res.result?.value && res.result.value.startsWith('data:image/png')) {
        const base64 = res.result.value.replace(/^data:image\/png;base64,/, '');
        const outPath = `scratch/${outFilePrefix}_${view.name}.png`;
        fs.writeFileSync(outPath, Buffer.from(base64, 'base64'));
        console.log(`Saved: ${outPath}`);
      }
    }
  } finally {
    chrome.kill();
  }
}

async function run() {
  console.log('Capturing Wide Flange 3D views...');
  await getSnapshots('http://localhost:3000/detail-produk-struktural-baja-berat-wide-flange', [
    { name: 'default', orbit: '40deg 60deg auto' },
    { name: 'perspective_match', orbit: '45deg 65deg auto' },
    { name: 'iso_view', orbit: '-35deg 70deg auto' },
    { name: 'cross_section', orbit: '85deg 80deg auto' }
  ], 'test_wf_shot');
}
run().catch(console.error);
