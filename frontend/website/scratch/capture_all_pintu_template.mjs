import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721";
const port = 9993;
const tmpDir = path.join(os.tmpdir(), `chrome-template-${Date.now()}`);

async function captureAll() {
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    '--window-size=1440,900',
    'http://localhost:3000/detail-produk-dekoratif-pintu-ruangan/'
  ]);

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 400));
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const tabs = await res.json();
      const tab = tabs.find(t => t.url && t.url.includes('localhost:3000'));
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

          // 1. Pintu Ruangan Desktop Hero & Intro
          await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
          await send('Page.navigate', { url: 'http://localhost:3000/detail-produk-dekoratif-pintu-ruangan/' });
          await new Promise(r => setTimeout(r, 2000));

          await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
          await new Promise(r => setTimeout(r, 300));
          const shot1 = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(artifactDir, 'pintu_ruangan_clean_hero.png'), Buffer.from(shot1.data, 'base64'));
          console.log('Saved pintu_ruangan_clean_hero.png');

          // 2. Scroll to #Spesifikasi
          await send('Runtime.evaluate', {
            expression: `document.getElementById('Spesifikasi')?.scrollIntoView({ behavior: 'instant', block: 'start' });`
          });
          await new Promise(r => setTimeout(r, 500));
          const shotSpecs = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(artifactDir, 'pintu_ruangan_clean_specs.png'), Buffer.from(shotSpecs.data, 'base64'));
          console.log('Saved pintu_ruangan_clean_specs.png');

          // 3. Scroll to #Tipe
          await send('Runtime.evaluate', {
            expression: `document.getElementById('Tipe')?.scrollIntoView({ behavior: 'instant', block: 'start' });`
          });
          await new Promise(r => setTimeout(r, 600));
          const shotTipe = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(artifactDir, 'pintu_ruangan_clean_tipe.png'), Buffer.from(shotTipe.data, 'base64'));
          console.log('Saved pintu_ruangan_clean_tipe.png');

          // 4. Scroll to Bottom (Pre-footer)
          await send('Runtime.evaluate', {
            expression: `window.scrollTo(0, document.body.scrollHeight);`
          });
          await new Promise(r => setTimeout(r, 600));
          const shotFooter = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(artifactDir, 'pintu_ruangan_clean_footer.png'), Buffer.from(shotFooter.data, 'base64'));
          console.log('Saved pintu_ruangan_clean_footer.png');

          // 5. Navigate to Pintu Kamar Mandi
          await send('Page.navigate', { url: 'http://localhost:3000/produk-sub-page-dekoratif-pintu-km/' });
          await new Promise(r => setTimeout(r, 2000));

          await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
          await new Promise(r => setTimeout(r, 300));
          const shotKMHero = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(artifactDir, 'pintu_km_clean_hero.png'), Buffer.from(shotKMHero.data, 'base64'));
          console.log('Saved pintu_km_clean_hero.png');

          // Scroll to #Tipe on KM
          await send('Runtime.evaluate', {
            expression: `document.getElementById('Tipe')?.scrollIntoView({ behavior: 'instant', block: 'start' });`
          });
          await new Promise(r => setTimeout(r, 600));
          const shotKMTipe = await send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(artifactDir, 'pintu_km_clean_tipe.png'), Buffer.from(shotKMTipe.data, 'base64'));
          console.log('Saved pintu_km_clean_tipe.png');

          console.log('SUCCESS: Clean screenshots captured without Accessories and without Video!');
          ws.close();
          chrome.kill();
          process.exit(0);
        };
        break;
      }
    } catch (e) {}
  }
}

captureAll();
