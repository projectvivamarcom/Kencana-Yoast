const { spawn } = require('child_process');
const fs = require('fs');

const targets = [
  { name: 'nokcropping', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokcropping/' },
  { name: 'nok-genteng', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-genteng/' },
  { name: 'nokbulat', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-nokbulat/' },
  { name: 'nok-atap-standart', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-atap-standart/' },
  { name: 'atap-lengkung', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-aksesoris-atap-lengkung/' },
  { name: 'nok-spc', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-nok-spc/' },
  { name: 'turbin-ventilator', url: 'https://kencanaindonesia.co.id/detail-produk-struktural-atap-turbin-ventilator/' }
];

async function run() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9231',
    '--disable-gpu',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9231/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    for (const t of targets) {
      console.log(`\n========================================\nPRODUCT: ${t.name}\n========================================`);
      const target = await send('Target.createTarget', { url: t.url });
      const pws = new WebSocket('ws://127.0.0.1:9231/devtools/page/' + target.targetId);
      const pcbs = new Map();
      let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

      await psend('Page.enable');
      await psend('DOM.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 6000));

      const evalRes = await psend('Runtime.evaluate', {
        expression: `
          (function() {
            var items = [];
            var all = document.querySelectorAll('*');
            for (var i = 0; i < all.length; i++) {
              var el = all[i];
              var cs = window.getComputedStyle(el);
              var bg = cs.backgroundImage;
              var r = el.getBoundingClientRect();
              if (bg && bg !== 'none' && !bg.includes('data:') && r.width > 50 && r.height > 50) {
                items.push({
                  type: 'bg',
                  tag: el.tagName,
                  class: el.className,
                  bg: bg,
                  rect: { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height) }
                });
              }
              if (el.tagName === 'IMG' && el.currentSrc && !el.currentSrc.includes('data:') && r.width > 50 && r.height > 50) {
                items.push({
                  type: 'img',
                  tag: 'IMG',
                  src: el.currentSrc,
                  rect: { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height) }
                });
              }
            }
            return JSON.stringify(items);
          })()
        `
      });

      const parsed = JSON.parse(evalRes.result.value || '[]');
      const filtered = parsed.filter(item => {
        const u = (item.bg || item.src || '').toLowerCase();
        return !u.includes('logo') && !u.includes('mican') && !u.includes('icon') && !u.includes('whatsapp') && !u.includes('footer');
      });

      console.log(`Found ${filtered.length} visual items:`);
      for (const item of filtered) {
        console.log(`- Type: ${item.type}, Rect: ${JSON.stringify(item.rect)}`);
        console.log(`  Source: ${item.bg || item.src}`);
        console.log(`  Class: ${item.class || ''}`);
      }

      await send('Target.closeTarget', { targetId: target.targetId });
    }

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
