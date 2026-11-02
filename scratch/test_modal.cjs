const { spawn } = require('child_process');
const fs = require('fs');

async function testModalAndSwitch() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9251',
    '--disable-gpu',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9251/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9251/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    await psend('Page.navigate', { url: 'http://localhost:3000/detail-produk-dekoratif-para-para' });
    await new Promise(r => setTimeout(r, 3000));

    // Click 'Teknis' tab inside ParaParaSpecifications
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Teknis');
        if (btn) btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 600));

    // Scroll to Spesifikasi
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const el = document.getElementById('Spesifikasi');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`
    });
    await new Promise(r => setTimeout(r, 600));

    let ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/shot_teknis_view.png', Buffer.from(ss.data, 'base64'));
    console.log('Saved scratch/shot_teknis_view.png');

    // Click 'Lihat Gambar Teknis (Partisi & Hanger)' button to open modal
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Lihat Gambar Teknis'));
        if (btn) btn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 800));

    ss = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('scratch/shot_modal.png', Buffer.from(ss.data, 'base64'));
    console.log('Saved scratch/shot_modal.png');

    pws.close();
    ws.close();
  } catch (err) {
    console.error(err);
  } finally {
    chrome.kill();
  }
}

testModalAndSwitch();

