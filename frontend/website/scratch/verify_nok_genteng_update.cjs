const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function test() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9235',
    '--disable-gpu',
    '--window-size=1280,900',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9235/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'http://localhost:3000/detail-produk-struktural-atap-nok-genteng' });
    const pws = new WebSocket('ws://127.0.0.1:9235/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 4000));

    // Scroll to technical banner section
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const techBtn = btns.find(b => b.textContent && b.textContent.includes('Gambar Teknis'));
        if (techBtn) {
          techBtn.closest('section').scrollIntoView({ behavior: 'instant', block: 'center' });
        }
      })()`
    });
    await new Promise(r => setTimeout(r, 1000));

    // Screenshot banner section
    const bannerShot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/verified_banner.png', Buffer.from(bannerShot.data, 'base64'));
    console.log('Banner screenshot saved: verified_banner.png');

    // Click 'Lihat Gambar Teknis' button to open modal
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const techBtn = btns.find(b => b.textContent && b.textContent.includes('Gambar Teknis'));
        if (techBtn) techBtn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 1200));

    // Screenshot modal
    const modalShot = await psend('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('frontend/website/scratch/verified_modal.png', Buffer.from(modalShot.data, 'base64'));
    console.log('Modal screenshot saved: verified_modal.png');

  } finally {
    chrome.kill();
  }
}

test().catch(e => { console.error(e); process.exit(1); });
