const { spawn } = require('child_process');
const fs = require('fs');

async function testUpvcModel() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9259',
    '--disable-gpu',
    '--window-size=1280,1000',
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

    const target = await send('Target.createTarget', { url: 'http://127.0.0.1:3000/detail-produk-roofingwailing-atap-upvc' });
    const pws = new WebSocket('ws://127.0.0.1:9259/devtools/page/' + target.targetId);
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
    await new Promise(r => setTimeout(r, 1500));

    // Check model-viewer materials
    const info = await psend('Runtime.evaluate', {
      expression: `(() => {
        const mv = document.querySelector("model-viewer");
        if (!mv) return "no model-viewer element";
        if (!mv.model) return "no mv.model";
        const mats = mv.model.materials.map(m => ({
          name: m.name,
          pbr: !!m.pbrMetallicRoughness,
          color: m.pbrMetallicRoughness?.baseColorFactor
        }));
        return JSON.stringify(mats);
      })()`
    });
    console.log('ModelViewer info:', info.result?.value);

    // Try applying blue color to material:
    const testColor = await psend('Runtime.evaluate', {
      expression: `(() => {
        const mv = document.querySelector("model-viewer");
        if (!mv || !mv.model || !mv.model.materials) return "cannot apply";
        const mat = mv.model.materials[0];
        mat.pbrMetallicRoughness.setBaseColorFactor([0.15, 0.45, 0.90, 1.0]);
        return "applied";
      })()`
    });
    console.log('Color change result:', testColor.result?.value);
    await new Promise(r => setTimeout(r, 1500));

    const shot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/test_upvc_blue.png', Buffer.from(shot.data, 'base64'));
    console.log('Screenshot saved to test_upvc_blue.png');
  } finally {
    chrome.kill();
  }
}
testUpvcModel();
