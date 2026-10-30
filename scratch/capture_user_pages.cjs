const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const targets = [
  {
    name: 'pintu-ruangan',
    url: 'http://localhost:3000/detail-produk-dekoratif-pintu-ruangan/'
  },
  {
    name: 'talang',
    url: 'http://localhost:3000/detail-produk-pendukung-talang'
  },
  {
    name: 'green-house',
    url: 'http://localhost:3000/detail-produk-struktural-green-house-spring-clip'
  }
];

async function run() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9251',
    '--disable-gpu',
    '--window-size=1366,768',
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

    for (const t of targets) {
      await psend('Page.navigate', { url: t.url });
      await new Promise(r => setTimeout(r, 1500));

      await psend('Runtime.evaluate', {
        expression: `(() => {
          // find section with background image that contains technical banner
          const allSections = Array.from(document.querySelectorAll('section'));
          const techSec = allSections.find(s => {
            const style = window.getComputedStyle(s);
            return style.backgroundImage && (
              style.backgroundImage.includes('pintu') ||
              style.backgroundImage.includes('Group-48096616') ||
              style.backgroundImage.includes('spring') ||
              style.backgroundImage.includes('SPRING')
            );
          });
          if (techSec) techSec.scrollIntoView({ behavior: 'instant', block: 'center' });
        })()`
      });
      await new Promise(r => setTimeout(r, 600));

      const ss = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`scratch/user_${t.name}_fixed.png`, Buffer.from(ss.data, 'base64'));
      console.log(`Saved scratch/user_${t.name}_fixed.png`);
    }

    pws.close();
    ws.close();
  } catch (err) {
    console.error(err);
  } finally {
    chrome.kill();
  }
}

run();

