const { spawn } = require('child_process');

async function test() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9226',
    '--disable-gpu',
    '--window-size=1440,1200',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  try {
    const v = await (await fetch('http://127.0.0.1:9226/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
    const target = await send('Target.createTarget', { url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr12-930/' });
    const pws = new WebSocket('ws://127.0.0.1:9226/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });
    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 6000));
    
    // Scroll element into view
    await psend('Runtime.evaluate', {
      expression: 'document.querySelector(".elementor-element-97e94e6").scrollIntoView();'
    });
    await new Promise(r => setTimeout(r, 2000));
    
    const res = await psend('Runtime.evaluate', {
      expression: 'window.getComputedStyle(document.querySelector(".elementor-element-97e94e6")).backgroundImage',
      returnByValue: true
    });
    console.log('backgroundImage after scroll:', res.result.value);
    
    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}
test();
