const { spawn } = require('child_process');
async function test() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9250',
    '--disable-gpu',
    '--window-size=1366,768',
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
    await psend('Page.navigate', { url: 'http://localhost:3000/detail-produk-dekoratif-pintu-ruangan' });
    await new Promise(r => setTimeout(r, 1500));
    const res = await psend('Runtime.evaluate', {
      expression: `(() => {
        const sections = Array.from(document.querySelectorAll('section'));
        const techSec = sections.find(s => s.style.backgroundImage && s.style.backgroundImage.includes('pintu'));
        if (!techSec) return 'Not found';
        const h2 = techSec.querySelector('h2');
        const h2Rect = h2 ? h2.getBoundingClientRect() : null;
        return {
          bgPos: window.getComputedStyle(techSec).backgroundPosition,
          h2Rect: h2Rect ? { x: Math.round(h2Rect.x), w: Math.round(h2Rect.width) } : null
        };
      })()`,
      returnByValue: true
    });
    console.log('pintu-ruangan tech banner:', res.result.value);
    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}
test();

