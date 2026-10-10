const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const pages = [
  { name: 'nokcropping', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokcropping/' },
  { name: 'nok-genteng', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-genteng/' },
  { name: 'nokbulat', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokbulat/' },
  { name: 'nok-atap-standart', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-atap-standart/' },
  { name: 'atap-lengkung', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-atap-lengkung/' },
  { name: 'nok-spc', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-spc/' },
  { name: 'turbin-ventilator', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-turbin-ventilator/' }
];

async function capture() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9229',
    '--disable-gpu',
    '--window-size=1400,900',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9229/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    for (const p of pages) {
      console.log(`Loading ${p.name}: ${p.url}...`);
      const target = await send('Target.createTarget', { url: p.url });
      const pws = new WebSocket('ws://127.0.0.1:9229/devtools/page/' + target.targetId);
      const pcbs = new Map();
      let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

      await psend('Page.enable');
      await psend('DOM.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 6000));

      // Scroll to feature section
      await psend('Runtime.evaluate', {
        expression: `(() => {
          document.querySelectorAll('.lazyload').forEach(el => {
            if (el.dataset.src) el.src = el.dataset.src;
            el.classList.remove('lazyload');
          });
          window.scrollTo(0, 500);
        })()`
      });
      await new Promise(r => setTimeout(r, 2000));

      const screenshot = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(__dirname, `live_screenshot_${p.name}.png`), Buffer.from(screenshot.data, 'base64'));
      console.log(`Saved screenshot live_screenshot_${p.name}.png`);

      await send('Target.closeTarget', { targetId: target.targetId });
    }

    ws.close();
  } catch (e) {
    console.error('Error during capture:', e);
  } finally {
    chrome.kill();
  }
}

capture();
