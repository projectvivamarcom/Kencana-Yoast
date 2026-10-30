const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const pages = [
  'detail-produk-dekoratif-para-para',
  'produk-sub-page-dekoratif-louvre',
  'detail-produk-struktural-struktural-decking-kf-620',
  'detail-produk-struktural-rangka-plafon-hollow',
  'detail-produk-struktural-atap-nok-genteng',
  'detail-produk-roofingwailing-atap-ecolip',
  'detail-produk-roofing-wailing-aksesoris-nokbulat',
  'detail-produk-roofing-wailing-genteng-genteng-cakra',
  'detail-produk-roofing-wailing-atap-airclad',
  'detail-produk-struktural-atap-nok-spc',
  'detail-produk-struktural-struktural-decking-ecodeck',
  'detail-produk-struktural-rangka-atap-reng',
  'detail-produk-struktural-baja-berat-cnp-baja-hitam'
];

async function check() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9247',
    '--disable-gpu',
    '--window-size=1366,768',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9247/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9247/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    for (const p of pages) {
      await psend('Page.navigate', { url: 'http://localhost:3000/' + p });
      await new Promise(r => setTimeout(r, 1200));

      const evalRes = await psend('Runtime.evaluate', {
        expression: `(() => {
          const allSections = Array.from(document.querySelectorAll('section'));
          const s = allSections.find(sec => {
            const h2 = sec.querySelector('h2');
            return h2 && (sec.textContent.includes('Gambar Teknis') || sec.textContent.includes('Konsultasi') || sec.querySelector('button, a.btn-figma'));
          });
          if (!s) return { found: false };
          s.scrollIntoView({ behavior: 'instant', block: 'center' });
          const style = window.getComputedStyle(s);
          const h2 = s.querySelector('h2');
          const btn = s.querySelector('button, a.btn-figma');
          const h2Rect = h2 ? h2.getBoundingClientRect() : null;
          const btnRect = btn ? btn.getBoundingClientRect() : null;
          const sRect = s.getBoundingClientRect();
          return {
            found: true,
            bgPos: style.backgroundPosition,
            h2Rect: h2Rect ? { x: Math.round(h2Rect.x), y: Math.round(h2Rect.y), w: Math.round(h2Rect.width) } : null,
            btnRect: btnRect ? { x: Math.round(btnRect.x), y: Math.round(btnRect.y), w: Math.round(btnRect.width) } : null,
            sRect: { x: sRect.x, y: sRect.y, w: sRect.width, h: sRect.height }
          };
        })()`,
        returnByValue: true
      });
      const data = evalRes.result.value;
      console.log(p, JSON.stringify(data));

      if (data && data.found) {
        const ss = await psend('Page.captureScreenshot', {
          format: 'png',
          clip: {
            x: Math.max(0, data.sRect.x),
            y: Math.max(0, data.sRect.y),
            width: data.sRect.w,
            height: Math.min(data.sRect.h, 768),
            scale: 1
          }
        });
        fs.writeFileSync('scratch/' + p + '_current.png', Buffer.from(ss.data, 'base64'));
      }
    }
    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}
check();

