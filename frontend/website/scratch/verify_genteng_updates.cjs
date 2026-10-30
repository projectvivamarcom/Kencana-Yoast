const { spawn } = require('child_process');
const fs = require('fs');

const pages = [
  { name: 'cakra', url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-cakra' },
  { name: 'klasik', url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-klasik' },
  { name: 'rocky', url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-rocky' },
  { name: 'toratora', url: 'http://localhost:3000/detail-produk-roofing-wailing-genteng-genteng-tora-tora' },
];

async function verifyPages() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9262',
    '--disable-gpu',
    '--window-size=1280,1400',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9262/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    for (const p of pages) {
      console.log('Capturing', p.name);
      const target = await send('Target.createTarget', { url: p.url });
      const pws = new WebSocket('ws://127.0.0.1:9262/devtools/page/' + target.targetId);
      const pcbs = new Map();
      let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

      await psend('Page.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 5000));

      // Scroll to intro section (showing product image)
      await psend('Runtime.evaluate', {
        expression: 'window.scrollTo(0, 450);'
      });
      await new Promise(r => setTimeout(r, 800));
      const shotIntro = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`frontend/website/scratch/verify_${p.name}_intro.png`, Buffer.from(shotIntro.data, 'base64'));

      // Scroll to specs section (showing keyMetrics)
      await psend('Runtime.evaluate', {
        expression: 'window.scrollTo(0, 950);'
      });
      await new Promise(r => setTimeout(r, 800));
      const shotSpecs = await psend('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`frontend/website/scratch/verify_${p.name}_specs.png`, Buffer.from(shotSpecs.data, 'base64'));
      console.log('Done', p.name);

      await send('Target.closeTarget', { targetId: target.targetId });
    }
    console.log('All pages verified!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}
verifyPages();

