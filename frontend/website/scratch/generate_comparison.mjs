import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9997;
const tmpDir = path.join(os.tmpdir(), `chrome-tune-${Date.now()}`);

async function testVariant(variantName, config) {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=390,844',
    'http://localhost:3000/perusahaan'
  ]);

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 500));
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const tabs = await res.json();
      const tab = tabs.find(t => t.type === 'page');
      if (tab) {
        const ws = new WebSocket(tab.webSocketDebuggerUrl);
        let id = 1;
        const send = (method, params = {}) => new Promise((resolve) => {
          const msgId = id++;
          const handler = (e) => {
            const msg = JSON.parse(e.data);
            if (msg.id === msgId) {
              ws.removeEventListener('message', handler);
              resolve(msg.result);
            }
          };
          ws.addEventListener('message', handler);
          ws.send(JSON.stringify({ id: msgId, method, params }));
        });

        await new Promise(resWs => { ws.onopen = resWs; });

        await send('Page.enable');
        await send('Runtime.enable');
        await send('Emulation.setDeviceMetricsOverride', {
          width: 390,
          height: 844,
          deviceScaleFactor: 2,
          mobile: true
        });

        await new Promise(r => setTimeout(r, 2800));

        await send('Runtime.evaluate', {
          expression: `
            const heroSec = document.querySelector('section');
            const heroImg = heroSec.querySelector('img');
            const heroTextWrap = heroSec.querySelector('.pt-28');
            const h1 = heroTextWrap.querySelector('h1');
            const p = heroTextWrap.querySelector('p');
            const wave = heroSec.querySelector('.hero-wave');

            heroSec.style.height = '${config.height}';
            heroSec.style.minHeight = '${config.height}';
            heroImg.style.objectFit = '${config.objectFit || 'cover'}';
            heroImg.style.objectPosition = '${config.objectPosition || 'center center'}';

            heroTextWrap.style.paddingTop = '${config.paddingTop || '75px'}';
            heroTextWrap.style.paddingBottom = '${config.paddingBottom || '0px'}';
            if (h1) {
              h1.style.fontSize = '${config.titleSize || '26px'}';
              h1.style.marginBottom = '${config.titleMb || '4px'}';
              h1.style.lineHeight = '1.2';
            }
            if (p) {
              p.style.fontSize = '${config.subSize || '11px'}';
              p.style.letterSpacing = '0.15em';
            }
            if (wave) {
              wave.style.height = '${config.waveHeight || '32px'}';
            }
          `
        });

        await new Promise(r => setTimeout(r, 600));

        const shot = await send('Page.captureScreenshot', {
          clip: { x: 0, y: 0, width: 390, height: 600, scale: 2 }
        });
        fs.writeFileSync(`C:\\Kencana-Yoast\\frontend\\website\\scratch\\${variantName}.png`, Buffer.from(shot.data, 'base64'));
        console.log(`Saved ${variantName}.png`);

        ws.close();
        chrome.kill();
        return;
      }
    } catch (e) {}
  }
}

async function main() {
  // Option 1: h=270px, cover center 15% (all 4 people visible, almost zero crop on sides)
  await testVariant('tune_270px', {
    height: '270px',
    objectFit: 'cover',
    objectPosition: 'center 12%',
    paddingTop: '68px',
    titleSize: '24px',
    subSize: '10px',
    waveHeight: '26px'
  });

  // Option 2: h=300px, cover center 15%
  await testVariant('tune_300px', {
    height: '300px',
    objectFit: 'cover',
    objectPosition: 'center 15%',
    paddingTop: '75px',
    titleSize: '26px',
    subSize: '11px',
    waveHeight: '30px'
  });

  // Option 3: h=330px, cover center 15%
  await testVariant('tune_330px', {
    height: '330px',
    objectFit: 'cover',
    objectPosition: 'center 15%',
    paddingTop: '80px',
    titleSize: '28px',
    subSize: '11px',
    waveHeight: '32px'
  });

  // Option 4: Full contain on dark backdrop
  await testVariant('tune_contain', {
    height: '280px',
    objectFit: 'contain',
    objectPosition: 'center bottom',
    paddingTop: '70px',
    titleSize: '22px',
    subSize: '10px',
    waveHeight: '24px'
  });
}

main();
