const { spawn } = require('child_process');
const fs = require('fs');

async function captureLiveBanner(width, height, filename) {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9228',
    '--disable-gpu',
    `--window-size=${width},${height}`,
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9228/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-kr12-930/' });
    const pws = new WebSocket('ws://127.0.0.1:9228/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('DOM.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 5000));

    // Force lazyload removal and add e-lazyloaded
    await psend('Runtime.evaluate', {
      expression: `(() => {
        document.querySelectorAll('.e-con').forEach(el => {
          el.classList.add('e-lazyloaded');
          el.classList.add('e-no-lazyload');
        });
        const el = document.querySelector(".elementor-element-97e94e6");
        if (el) {
          el.style.backgroundImage = 'url("https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096642-1-1-scaled.jpg")';
          el.scrollIntoView({block: 'center'});
        }
      })()`
    });
    await new Promise(r => setTimeout(r, 3000));

    const doc = await psend('DOM.getDocument');
    const nodeRes = await psend('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '.elementor-element-97e94e6' });

    const box = await psend('DOM.getBoxModel', { nodeId: nodeRes.nodeId });
    const quad = box.model.border;
    const minX = Math.min(quad[0], quad[2], quad[4], quad[6]);
    const minY = Math.min(quad[1], quad[3], quad[5], quad[7]);
    const maxX = Math.max(quad[0], quad[2], quad[4], quad[6]);
    const maxY = Math.max(quad[1], quad[3], quad[5], quad[7]);

    const screenshot = await psend('Page.captureScreenshot', {
      format: 'png',
      clip: {
        x: Math.max(0, minX),
        y: Math.max(0, minY),
        width: maxX - minX,
        height: maxY - minY,
        scale: 1
      }
    });

    fs.writeFileSync(filename, Buffer.from(screenshot.data, 'base64'));
    console.log(`Saved ${filename}`);

    pws.close();
    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}

async function run() {
  await captureLiveBanner(1440, 1200, 'live_kr12_banner_desktop.png');
}
run();
