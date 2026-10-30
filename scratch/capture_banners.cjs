const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'screenshots');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const allPages = [
  "detail-produk-dekoratif-para-para",
  "detail-produk-dekoratif-pintu-ruangan",
  "detail-produk-roofing-wailing-aksesoris-atap-lengkung",
  "detail-produk-roofing-wailing-aksesoris-nokbulat",
  "detail-produk-roofing-wailing-aksesoris-nokcropping",
  "detail-produk-roofing-wailing-atap-airclad",
  "detail-produk-roofing-wailing-atap-atap-lengkung",
  "detail-produk-roofing-wailing-atap-ecosnap",
  "detail-produk-roofing-wailing-atap-kr10-760",
  "detail-produk-roofing-wailing-atap-kr12-930",
  "detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930",
  "detail-produk-roofing-wailing-atap-lengkung-flora",
  "detail-produk-roofing-wailing-atap-trimlock",
  "detail-produk-roofing-wailing-genteng-genteng-cakra",
  "detail-produk-roofing-wailing-genteng-genteng-klasik",
  "detail-produk-roofing-wailing-genteng-genteng-rocky",
  "detail-produk-roofing-wailing-genteng-genteng-tora-tora",
  "detail-produk-roofingwailing-atap-ecolip",
  "detail-produk-roofingwailing-atap-econine",
  "detail-produk-roofingwailing-atap-ecospan-7501000",
  "detail-produk-roofingwailing-atap-ecotrim-1060",
  "detail-produk-roofingwailing-atap-gelombang-bulat",
  "detail-produk-roofingwailing-atap-kr3-760",
  "detail-produk-roofingwailing-atap-kr5-750",
  "detail-produk-roofingwailing-atap-upvc",
  "detail-produk-struktural-atap-nok-atap-standart",
  "detail-produk-struktural-atap-nok-genteng",
  "detail-produk-struktural-atap-nok-spc",
  "detail-produk-struktural-atap-turbin-ventilator",
  "detail-produk-struktural-baja-berat-cnp-baja-hitam",
  "detail-produk-struktural-baja-berat-kanalum",
  "detail-produk-struktural-rangka-atap-kanal-c",
  "detail-produk-struktural-rangka-atap-reng",
  "detail-produk-struktural-rangka-atap-shadow-line",
  "detail-produk-struktural-rangka-partisi-metal-stud",
  "detail-produk-struktural-rangka-partisi-urunner",
  "detail-produk-struktural-rangka-plafon-furing",
  "detail-produk-struktural-rangka-plafon-hollow",
  "detail-produk-struktural-rangka-plafon-wall-angle",
  "detail-produk-struktural-struktural-decking-ecodeck",
  "detail-produk-struktural-struktural-decking-ecodeck-nt",
  "detail-produk-struktural-struktural-decking-endstop",
  "detail-produk-struktural-struktural-decking-kf-620",
  "detail-produk-struktural-struktural-decking-wiremesh",
  "produk-sub-page-dekoratif-ceilling",
  "produk-sub-page-dekoratif-louvre",
  "produk-sub-page-dekoratif-pintu-km"
];

async function captureBanners() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9244',
    '--disable-gpu',
    '--window-size=1366,768',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9244/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9244/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    for (let idx = 0; idx < allPages.length; idx++) {
      const pageName = allPages[idx];
      const url = `http://localhost:3000/${pageName}`;
      try {
        await psend('Page.navigate', { url });
        await new Promise(r => setTimeout(r, 1200));

        await psend('Runtime.evaluate', {
          expression: `(() => {
            const sections = Array.from(document.querySelectorAll('section'));
            const techSection = sections.find(s => {
              const style = window.getComputedStyle(s);
              const bg = style.backgroundImage;
              return bg && bg !== 'none' && !s.closest('header') && !s.closest('footer') && !s.querySelector('nav');
            }) || sections.find(s => s.querySelector('button') && s.textContent.includes('Gambar Teknis'));

            if (techSection) {
              techSection.scrollIntoView({ behavior: 'instant', block: 'center' });
            }
          })()`
        });
        await new Promise(r => setTimeout(r, 400));

        const ss = await psend('Page.captureScreenshot', { format: 'png' });
        const filename = path.join(outDir, `${pageName.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`);
        fs.writeFileSync(filename, Buffer.from(ss.data, 'base64'));
        console.log(`[${idx+1}/${allPages.length}] Saved screenshot: ${pageName}`);
      } catch (e) {
        console.error(`Failed ${pageName}:`, e.message);
      }
    }

    pws.close();
    ws.close();
  } catch (err) {
    console.error('Error during capture:', err);
  } finally {
    chrome.kill();
    await new Promise(r => setTimeout(r, 1000));
  }
}

captureBanners();
