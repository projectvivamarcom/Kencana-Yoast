const { spawn } = require('child_process');
const fs = require('fs');

async function capture(url, outPath) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9235;
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--disable-gpu',
    '--window-size=1280,1000',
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
    await new Promise(r => setTimeout(r, 4000));

    await psend('Runtime.evaluate', {
      expression: `
        new Promise(resolve => {
          let count = 0;
          const interval = setInterval(() => {
            window.scrollTo(0, 1100);
            count++;
            if (count > 5) {
              clearInterval(interval);
              resolve();
            }
          }, 200);
        })
      `,
      awaitPromise: true
    });
    await new Promise(r => setTimeout(r, 1000));

    const ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(ss.data, 'base64'));
    console.log('Saved', outPath);
    pws.close();
    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}

async function run() {
  await capture('http://localhost:3000/detail-produk-struktural-rangka-plafon-wall-angle', 'C:/Users/KENCANA/.gemini/antigravity/brain/d67446db-9cfe-4ba7-9e31-f13ad6c93387/scratch/shot_wall_angle_new.png');
}
run();
