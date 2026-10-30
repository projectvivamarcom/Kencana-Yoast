const { spawn } = require('child_process');
const fs = require('fs');

async function captureModelViewer() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9259',
    '--disable-gpu',
    '--window-size=1600,1400',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9259/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-cakra' });
    const pws = new WebSocket('ws://127.0.0.1:9259/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 6000));

    // Wait until model-viewer is loaded
    await psend('Runtime.evaluate', {
      expression: `
        new Promise((resolve) => {
          const mv = document.querySelector('model-viewer');
          if (!mv) return resolve('no mv');
          if (mv.loaded) return resolve('already loaded');
          mv.addEventListener('load', () => resolve('loaded'), { once: true });
          setTimeout(() => resolve('timeout'), 5000);
        })
      `,
      awaitPromise: true
    });

    // Let's test capturing in Biru Bromo and in Netral Zinium:
    // First, let's select Biru Bromo swatch:
    const clickBlue = await psend('Runtime.evaluate', {
      expression: `
        (() => {
          // Find button or swatch for Biru Bromo
          const buttons = Array.from(document.querySelectorAll('button'));
          const blueBtn = buttons.find(b => b.title && b.title.includes('Biru Bromo') || (b.getAttribute('aria-label') && b.getAttribute('aria-label').includes('Biru Bromo')));
          if (blueBtn) {
            blueBtn.click();
            return 'clicked blue';
          }
          // Or apply factor directly to model-viewer material
          const mv = document.querySelector('model-viewer');
          if (mv && mv.model && mv.model.materials) {
            const mat = mv.model.materials[0];
            mat.pbrMetallicRoughness.setBaseColorFactor([0.06, 0.42, 0.95, 1.0]);
            mat.pbrMetallicRoughness.setRoughnessFactor(0.35);
            mat.pbrMetallicRoughness.setMetallicFactor(0.15);
            return 'applied blue directly';
          }
          return 'not found';
        })()
      `
    });
    console.log('Blue swatch result:', clickBlue);
    await new Promise(r => setTimeout(r, 1500));

    // Capture model-viewer canvas dataURL
    const dataUrlRes = await psend('Runtime.evaluate', {
      expression: `
        (async () => {
          const mv = document.querySelector('model-viewer');
          if (!mv) return null;
          // Set camera angle if desired, or use current
          // mv.toDataURL returns transparent PNG
          return mv.toDataURL('image/png');
        })()
      `,
      awaitPromise: true
    });

    if (dataUrlRes.result && dataUrlRes.result.value) {
      const b64 = dataUrlRes.result.value.replace(/^data:image\/png;base64,/, '');
      fs.writeFileSync('frontend/website/scratch/cakra_mv_blue.png', Buffer.from(b64, 'base64'));
      console.log('Saved cakra_mv_blue.png successfully!');
    } else {
      console.log('Failed to get dataURL:', dataUrlRes);
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}

captureModelViewer();

