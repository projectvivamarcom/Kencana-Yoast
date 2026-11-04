const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9252',
    '--disable-gpu',
    '--window-size=1280,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 2000));

  try {
    const v = await (await fetch('http://127.0.0.1:9252/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9252/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    console.log('Navigating to http://localhost:3000/detail-produk-roofing-wailing-atap-atap-lengkung ...');
    await psend('Page.navigate', { url: 'http://localhost:3000/detail-produk-roofing-wailing-atap-atap-lengkung' });
    await new Promise(r => setTimeout(r, 4000));

    // Scroll to the showcase cards section
    await psend('Runtime.evaluate', {
      expression: `(() => {
        const textNodes = Array.from(document.querySelectorAll('h4')).filter(el => el.textContent.includes('Desain lebih fleksibel'));
        if (textNodes.length > 0) {
          textNodes[0].scrollIntoView({ behavior: 'instant', block: 'center' });
        }
      })()`
    });
    await new Promise(r => setTimeout(r, 1000));

    let ss = await psend('Page.captureScreenshot', { format: 'png' });
    const outPath = 'c:\\Kencana-Yoast\\scratch\\verify_atap_lengkung_fix.png';
    fs.writeFileSync(outPath, Buffer.from(ss.data, 'base64'));
    console.log('Saved screenshot to ' + outPath);

    pws.close();
    ws.close();
  } catch (err) {
    console.error('Error during capture:', err);
  } finally {
    chrome.kill();
  }
}

capture();
