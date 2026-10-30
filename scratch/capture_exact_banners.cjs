const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'exact_banners');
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

async function run() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9246',
    '--disable-gpu',
    '--window-size=1366,768',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9246/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9246/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    const metaList = [];

    for (let idx = 0; idx < allPages.length; idx++) {
      const pageName = allPages[idx];
      const url = `http://localhost:3000/${pageName}`;
      try {
        await psend('Page.navigate', { url });
        await new Promise(r => setTimeout(r, 1200));

        // Find the technical banner section
        const evalRes = await psend('Runtime.evaluate', {
          expression: `(() => {
            // Find section containing button with text 'Gambar Teknis' or cta
            const allSections = Array.from(document.querySelectorAll('section'));
            let techSec = allSections.find(s => {
              const h2 = s.querySelector('h2');
              const btn = s.querySelector('button, a.btn-figma');
              return h2 && (btn || s.textContent.includes('Gambar Teknis') || s.textContent.includes('Konsultasi'));
            });
            if (!techSec) {
              techSec = allSections.find(s => {
                const style = window.getComputedStyle(s);
                return style.backgroundImage && style.backgroundImage.includes('/assets/') && !s.querySelector('nav');
              });
            }

            if (!techSec) return { found: false, page: '${pageName}' };

            techSec.scrollIntoView({ behavior: 'instant', block: 'center' });

            const sRect = techSec.getBoundingClientRect();
            const h2 = techSec.querySelector('h2');
            const h2Rect = h2 ? h2.getBoundingClientRect() : null;
            const btn = techSec.querySelector('button, a.btn-figma');
            const btnRect = btn ? btn.getBoundingClientRect() : null;
            const style = window.getComputedStyle(techSec);

            return {
              found: true,
              page: '${pageName}',
              bgImage: style.backgroundImage,
              bgPos: style.backgroundPosition,
              bgSize: style.backgroundSize,
              h2Text: h2 ? h2.textContent.trim().replace(/\\s+/g, ' ') : '',
              secRect: { x: sRect.x, y: sRect.y, w: sRect.width, h: sRect.height },
              h2Rect: h2Rect ? { x: Math.round(h2Rect.x), y: Math.round(h2Rect.y), w: Math.round(h2Rect.width), h: Math.round(h2Rect.height) } : null,
              btnRect: btnRect ? { x: Math.round(btnRect.x), y: Math.round(btnRect.y), w: Math.round(btnRect.width), h: Math.round(btnRect.height) } : null
            };
          })()`,
          returnByValue: true
        });

        const val = evalRes.result.value;
        metaList.push(val);

        await new Promise(r => setTimeout(r, 400));

        // Capture screenshot of viewport
        if (val && val.secRect) {
          const ss = await psend('Page.captureScreenshot', {
            format: 'png',
            clip: {
              x: Math.max(0, val.secRect.x),
              y: Math.max(0, val.secRect.y),
              width: val.secRect.w,
              height: Math.min(val.secRect.h, 768),
              scale: 1
            }
          });
          const filename = path.join(outDir, `${pageName}.png`);
          fs.writeFileSync(filename, Buffer.from(ss.data, 'base64'));
          console.log(`[${idx+1}/${allPages.length}] ${pageName}: h2 at x=${val.h2Rect ? val.h2Rect.x : 'N/A'}, w=${val.h2Rect ? val.h2Rect.w : 'N/A'}`);
        } else {
          console.log(`[${idx+1}/${allPages.length}] ${pageName}: Section NOT FOUND`);
        }
      } catch (err) {
        console.error(`Error on ${pageName}:`, err.message);
      }
    }

    fs.writeFileSync('scratch/exact_meta.json', JSON.stringify(metaList, null, 2));
    console.log('Done!');
    pws.close();
    ws.close();
  } catch (err) {
    console.error(err);
  } finally {
    chrome.kill();
  }
}

run();

