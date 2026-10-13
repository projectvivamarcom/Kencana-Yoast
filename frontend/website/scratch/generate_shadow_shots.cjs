const { spawn } = require('child_process');
const fs = require('fs');

async function main() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9251;
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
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

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-struktural-rangka-atap-shadow-line' });
    const pws = new WebSocket(`ws://127.0.0.1:${port}/devtools/page/` + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 4000));

    // Wait for model-viewer and stop auto-rotate
    await psend('Runtime.evaluate', {
      expression: `
        new Promise((resolve) => {
          const mv = document.querySelector('model-viewer');
          if (!mv) return resolve('No model-viewer');
          mv.removeAttribute('auto-rotate');
          mv.autoRotate = false;
          // enlarge container for high-res render
          mv.style.width = '1200px';
          mv.style.height = '800px';
          if (mv.parentElement) {
            mv.parentElement.style.width = '1200px';
            mv.parentElement.style.height = '800px';
          }
          if (mv.loaded) return resolve('Loaded');
          mv.addEventListener('load', () => resolve('Loaded'), { once: true });
          setTimeout(() => resolve('Timeout'), 5000);
        })
      `,
      awaitPromise: true
    });

    const shots = [
      { name: 'full_iso', orbit: '45deg 60deg auto', fov: 'auto' },
      { name: 'side_iso', orbit: '65deg 70deg auto', fov: 'auto' },
      { name: 'top_iso', orbit: '30deg 45deg auto', fov: 'auto' },
      { name: 'cross_section', orbit: '90deg 85deg 40%', fov: '25deg' },
      { name: 'front_z', orbit: '10deg 75deg 40%', fov: '25deg' },
      { name: 'perforation_zoom', orbit: '50deg 55deg 35%', fov: '20deg' }
    ];

    for (const s of shots) {
      const res = await psend('Runtime.evaluate', {
        expression: `
          (async () => {
            const mv = document.querySelector('model-viewer');
            if (!mv) return null;
            mv.removeAttribute('auto-rotate');
            mv.cameraOrbit = '${s.orbit}';
            if ('${s.fov}' !== 'auto') mv.fieldOfView = '${s.fov}';
            if (mv.jumpCameraToGoal) mv.jumpCameraToGoal();
            await new Promise(r => setTimeout(r, 1200));
            return mv.toDataURL('image/png');
          })()
        `,
        awaitPromise: true,
        returnByValue: true
      });

      if (res.result.value && res.result.value.startsWith('data:image/png')) {
        const base64 = res.result.value.replace(/^data:image\/png;base64,/, '');
        const out = `frontend/website/scratch/test_shot_${s.name}.png`;
        fs.writeFileSync(out, Buffer.from(base64, 'base64'));
        console.log(`Saved: ${out}`);
      } else {
        console.log(`Failed for ${s.name}:`, res);
      }
    }

    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}

main().catch(console.error);

