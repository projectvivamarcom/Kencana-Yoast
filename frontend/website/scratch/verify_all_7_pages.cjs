const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const screenshotDir = path.join(__dirname, 'verification_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

const targetPages = [
  { name: '1_nok_cropping', url: 'http://localhost:3000/detail-produk-roofing-wailing-aksesoris-nokcropping' },
  { name: '2_nok_genteng', url: 'http://localhost:3000/detail-produk-struktural-atap-nok-genteng' },
  { name: '3_nok_bulat', url: 'http://localhost:3000/detail-produk-roofing-wailing-aksesoris-nokbulat' },
  { name: '4_nok_standart', url: 'http://localhost:3000/detail-produk-struktural-atap-nok-atap-standart' },
  { name: '5_atap_lengkung', url: 'http://localhost:3000/detail-produk-roofing-wailing-aksesoris-atap-lengkung' },
  { name: '6_nok_spc', url: 'http://localhost:3000/detail-produk-struktural-atap-nok-spc' },
  { name: '7_turbin_ventilator', url: 'http://localhost:3000/detail-produk-struktural-atap-turbin-ventilator' }
];

const viewports = [
  { label: 'desktop', width: 1280, height: 900 },
  { label: 'tablet_768', width: 768, height: 1024 },
  { label: 'mobile_390', width: 390, height: 844 }
];

async function run() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9230',
    '--disable-gpu',
    '--window-size=1280,900',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9230/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    for (const page of targetPages) {
      console.log(`\n========================================\nValidating Page: ${page.name} (${page.url})`);
      const target = await send('Target.createTarget', { url: page.url });
      const pws = new WebSocket('ws://127.0.0.1:9230/devtools/page/' + target.targetId);
      const pcbs = new Map();
      let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

      await psend('Page.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 3500));

      // Inspect showcase section images
      const checkRes = await psend('Runtime.evaluate', {
        expression: `(() => {
          const bgSection = document.querySelector('section .bg-\\\\[\\\\#F8F9FA\\\\]') || document.querySelector('.bg-\\\\[\\\\#F8F9FA\\\\]');
          if (!bgSection) return { error: 'Feature showcase section not found' };
          const imgs = [...bgSection.querySelectorAll('img')].map(img => ({
            src: img.src,
            alt: img.alt,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            complete: img.complete
          }));
          return { found: true, imageCount: imgs.length, images: imgs };
        })()`,
        returnByValue: true
      });

      console.log('DOM Inspection Result:', JSON.stringify(checkRes.result.value, null, 2));

      // Capture screenshots across the 3 responsive breakpoints
      for (const vp of viewports) {
        await psend('Emulation.setDeviceMetricsOverride', {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: 1,
          mobile: vp.label.includes('mobile')
        });

        // Scroll feature section into view
        await psend('Runtime.evaluate', {
          expression: `(() => {
            const bgSection = document.querySelector('section .bg-\\\\[\\\\#F8F9FA\\\\]') || document.querySelector('.bg-\\\\[\\\\#F8F9FA\\\\]');
            if (bgSection) {
              bgSection.scrollIntoView({ behavior: 'instant', block: 'center' });
            }
          })()`
        });
        await new Promise(r => setTimeout(r, 600));

        const ss = await psend('Page.captureScreenshot', { format: 'png' });
        const filePath = path.join(screenshotDir, `${page.name}_${vp.label}.png`);
        fs.writeFileSync(filePath, Buffer.from(ss.data, 'base64'));
        console.log(`Saved screenshot: ${page.name}_${vp.label}.png (${vp.width}x${vp.height})`);
      }

      await send('Target.closeTarget', { targetId: target.targetId });
    }

    ws.close();
  } finally {
    chrome.kill();
  }
}

run().catch(err => {
  console.error('Validation script error:', err);
  process.exit(1);
});
