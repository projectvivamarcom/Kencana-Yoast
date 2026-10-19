import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9995;
const tmpDir = path.join(os.tmpdir(), `chrome-test-${Date.now()}`);

async function run() {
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

        ws.onopen = async () => {
          await send('Page.enable');
          await send('Runtime.enable');
          await send('Emulation.setDeviceMetricsOverride', {
            width: 390,
            height: 844,
            deviceScaleFactor: 2,
            mobile: true
          });

          // Wait 3s for Nuxt page to render and kipas animation to finish
          await new Promise(r => setTimeout(r, 3500));

          // 1. Capture current baseline
          const shot1 = await send('Page.captureScreenshot', {
            clip: { x: 0, y: 0, width: 390, height: 750, scale: 2 }
          });
          fs.writeFileSync('C:\\Kencana-Yoast\\frontend\\website\\scratch\\shot_current.png', Buffer.from(shot1.data, 'base64'));
          console.log('Saved shot_current.png');

          // Variant A: object-contain on image inside current hero height
          await send('Runtime.evaluate', {
            expression: `
              const img = document.querySelector('section.group\\/hero img');
              if (img) {
                img.className = 'absolute inset-0 w-full h-full object-contain object-center pointer-events-none select-none';
              }
            `
          });
          await new Promise(r => setTimeout(r, 500));
          const shotA = await send('Page.captureScreenshot', {
            clip: { x: 0, y: 0, width: 390, height: 750, scale: 2 }
          });
          fs.writeFileSync('C:\\Kencana-Yoast\\frontend\\website\\scratch\\shot_variant_contain.png', Buffer.from(shotA.data, 'base64'));
          console.log('Saved shot_variant_contain.png');

          // Variant B: responsive height hero matching photo aspect ratio (~260-320px) with adjusted typography
          await send('Runtime.evaluate', {
            expression: `
              const sec = document.querySelector('section.group\\/hero');
              const img = document.querySelector('section.group\\/hero img');
              const titleBox = document.querySelector('section.group\\/hero .max-w-full');
              const h1 = titleBox ? titleBox.querySelector('h1') : null;
              const p = titleBox ? titleBox.querySelector('p') : null;
              const contentWrap = document.querySelector('section.group\\/hero .pt-28');
              const wave = document.querySelector('section.group\\/hero .hero-wave');

              if (sec) {
                sec.style.height = '280px';
                sec.style.minHeight = '280px';
              }
              if (img) {
                img.style.objectFit = 'cover';
                img.style.objectPosition = 'center 20%';
              }
              if (contentWrap) {
                contentWrap.style.paddingTop = '80px';
                contentWrap.style.paddingBottom = '20px';
              }
              if (h1) {
                h1.style.fontSize = '26px';
                h1.style.marginBottom = '6px';
                h1.style.lineHeight = '1.2';
              }
              if (p) {
                p.style.fontSize = '11px';
                p.style.letterSpacing = '0.15em';
              }
              if (wave) {
                wave.style.height = '30px';
              }
            `
          });
          await new Promise(r => setTimeout(r, 500));
          const shotB = await send('Page.captureScreenshot', {
            clip: { x: 0, y: 0, width: 390, height: 500, scale: 2 }
          });
          fs.writeFileSync('C:\\Kencana-Yoast\\frontend\\website\\scratch\\shot_variant_compact_hero.png', Buffer.from(shotB.data, 'base64'));
          console.log('Saved shot_variant_compact_hero.png');

          // Variant C: What if hero height is 340px, showing all 4 people with object-cover object-center?
          await send('Runtime.evaluate', {
            expression: `
              const sec = document.querySelector('section.group\\/hero');
              const img = document.querySelector('section.group\\/hero img');
              if (sec) {
                sec.style.height = '340px';
                sec.style.minHeight = '340px';
              }
              if (img) {
                img.style.objectFit = 'cover';
                img.style.objectPosition = 'center';
              }
            `
          });
          await new Promise(r => setTimeout(r, 500));
          const shotC = await send('Page.captureScreenshot', {
            clip: { x: 0, y: 0, width: 390, height: 550, scale: 2 }
          });
          fs.writeFileSync('C:\\Kencana-Yoast\\frontend\\website\\scratch\\shot_variant_340px.png', Buffer.from(shotC.data, 'base64'));
          console.log('Saved shot_variant_340px.png');

          ws.close();
          chrome.kill();
          process.exit(0);
        };
        break;
      }
    } catch (e) {}
  }
}

run();
