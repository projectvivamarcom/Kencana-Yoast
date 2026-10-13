const { spawn } = require('child_process');
const fs = require('fs');

async function capture(url, selector, outPath) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9245;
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

    const target = await send('Target.createTarget', { url });
    const pws = new WebSocket(`ws://127.0.0.1:${port}/devtools/page/` + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 4500));

    await psend('Runtime.evaluate', {
      expression: `(() => {
        const el = document.querySelector('${selector}') || document.querySelector('model-viewer');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      })()`
    });
    await new Promise(r => setTimeout(r, 1500));

    const ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(ss.data, 'base64'));
    console.log('Saved:', outPath);
    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}

async function main() {
  await capture('http://localhost:3000/detail-produk-struktural-rangka-atap-shadow-line', 'model-viewer', 'frontend/website/scratch/shadow_line_spec_3d.png');
}
main().catch(console.error);

