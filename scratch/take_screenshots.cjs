const { spawn } = require('child_process');
const fs = require('fs');

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9250',
    '--disable-gpu',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9250/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9250/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    await psend('Page.navigate', { url: 'http://localhost:3000/detail-produk-dekoratif-para-para' });
    await new Promise(r => setTimeout(r, 3000));

    // Scroll to Spesifikasi
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const el = document.getElementById('Spesifikasi');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`
    });
    await new Promise(r => setTimeout(r, 800));

    let ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/shot_spesifikasi.png', Buffer.from(ss.data, 'base64'));
    console.log('Saved scratch/shot_spesifikasi.png');

    // Scroll to Fitur & Keunggulan
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const el = document.getElementById('Fitur&Keunggulan');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`
    });
    await new Promise(r => setTimeout(r, 800));

    ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/shot_keunggulan.png', Buffer.from(ss.data, 'base64'));
    console.log('Saved scratch/shot_keunggulan.png');

    // Scroll to Tipe (Hanger)
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const el = document.getElementById('Tipe');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`
    });
    await new Promise(r => setTimeout(r, 800));

    ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/shot_hanger.png', Buffer.from(ss.data, 'base64'));
    console.log('Saved scratch/shot_hanger.png');

    // Scroll to Aksesoris & Penunjang
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const el = document.getElementById('Aksesoris&Penunjang');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`
    });
    await new Promise(r => setTimeout(r, 800));

    ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/shot_accessories.png', Buffer.from(ss.data, 'base64'));
    console.log('Saved scratch/shot_accessories.png');

    pws.close();
    ws.close();
  } catch (err) {
    console.error(err);
  } finally {
    chrome.kill();
  }
}

capture();

