const { spawn } = require('child_process');
const fs = require('fs');

async function convertToJpg() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9226',
    '--disable-gpu',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9226/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9226/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    // Read base64 of Group-48096624-3-1.png
    const pngBase64 = fs.readFileSync('frontend/website/scratch/Group-48096624-3-1.png').toString('base64');
    
    const result = await psend('Runtime.evaluate', {
      expression: `new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL('image/jpeg', 0.92));
        };
        img.src = 'data:image/png;base64,${pngBase64}';
      })`,
      awaitPromise: true,
      returnByValue: true
    });

    const dataUrl = result.result.value;
    const base64Data = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
    const jpgBuf = Buffer.from(base64Data, 'base64');

    fs.writeFileSync('frontend/website/public/assets/roofing-walling/atap/bann-ecosnap.jpg', jpgBuf);
    fs.writeFileSync('frontend/website/public/assets/img/bann-ecosnap.jpg', jpgBuf);
    if (fs.existsSync('frontend/website/assets/img/bann-ecosnap.jpg')) {
      fs.writeFileSync('frontend/website/assets/img/bann-ecosnap.jpg', jpgBuf);
    }
    console.log('Successfully wrote bann-ecosnap.jpg, size:', jpgBuf.length);

    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}

convertToJpg();

