const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');

async function test() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9992',
    '--window-size=478,858',
    'http://localhost:3000/detail-produk-struktural-pipa-galvanis'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  const json = await new Promise((res, rej) => {
    http.get('http://127.0.0.1:9992/json', r => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });

  const tab = json.find(t => t.url && t.url.includes('pipa-galvanis'));
  if (!tab) {
    console.log('No tab found', json);
    chrome.kill();
    return;
  }

  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  const send = (method, params = {}) => new Promise(res => {
    const msgId = id++;
    const handler = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id === msgId) {
        ws.removeEventListener('message', handler);
        res(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });

  await send('Emulation.setDeviceMetricsOverride', {
    width: 478,
    height: 858,
    deviceScaleFactor: 2,
    mobile: true
  });

  await new Promise(r => setTimeout(r, 1500));

  const evalRes = await send('Runtime.evaluate', {
    expression: `(() => {
      const all = Array.from(document.querySelectorAll('*'));
      const overflowing = all.filter(el => {
        const r = el.getBoundingClientRect();
        return r.right > window.innerWidth + 2;
      });
      return {
        bodyScrollWidth: document.body.scrollWidth,
        documentElementScrollWidth: document.documentElement.scrollWidth,
        windowInnerWidth: window.innerWidth,
        overflowingRoots: overflowing.filter(el => !el.parentElement || !overflowing.includes(el.parentElement)).map(el => ({
          tag: el.tagName,
          id: el.id,
          cls: el.className ? el.className.toString() : '',
          scrollWidth: el.scrollWidth,
          offsetWidth: el.offsetWidth,
          rect: el.getBoundingClientRect()
        }))
      };
    })()`,
    returnByValue: true
  });

  console.log('Eval result:', JSON.stringify(evalRes.result.value, null, 2));

  // scroll to variants
  await send('Runtime.evaluate', {
    expression: `const el = document.querySelector('section.bg-\\\\[\\\\#F6F7F9\\\\]') || document.querySelector('section'); if (el) el.scrollIntoView();`
  });
  await new Promise(r => setTimeout(r, 800));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('frontend/website/scratch/current_mobile.png', Buffer.from(shot.data, 'base64'));
  console.log('Screenshot saved to frontend/website/scratch/current_mobile.png');

  chrome.kill();
}

test().catch(console.error);
