const { spawn } = require('child_process');

async function measure() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new', '--remote-debugging-port=9227', '--disable-gpu', '--window-size=1280,1000', 'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  try {
    const v = await (await fetch('http://127.0.0.1:9227/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1; const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    for (const url of [
      'http://localhost:3000/detail-produk-struktural-baja-berat-kanalum',
      'http://localhost:3000/detail-produk-struktural-baja-berat-cnp-baja-hitam',
      'http://localhost:3000/detail-produk-struktural-rangka-atap-kanal-c'
    ]) {
      const target = await send('Target.createTarget', { url });
      const pws = new WebSocket('ws://127.0.0.1:9227/devtools/page/' + target.targetId);
      const pcbs = new Map(); let pid = 1;
      pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
      await new Promise(r => pws.onopen = r);
      const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });
      await psend('Page.enable');
      await psend('Runtime.enable');
      await new Promise(r => setTimeout(r, 2500));
      const res = await psend('Runtime.evaluate', {
        expression: `(() => {
          const el = document.querySelectorAll('.grid')[0];
          if (!el) return null;
          const b = el.getBoundingClientRect();
          const c1 = el.children[0]?.getBoundingClientRect();
          const c2 = el.children[1]?.getBoundingClientRect();
          const img1 = el.querySelectorAll('img')[0]?.getBoundingClientRect();
          const img2 = el.querySelectorAll('img')[1]?.getBoundingClientRect();
          const img3 = el.querySelectorAll('img')[2]?.getBoundingClientRect();
          return {
            gridHeight: b.height,
            c1Height: c1?.height,
            c2Height: c2?.height,
            img1: { w: img1?.width, h: img1?.height },
            img2: { w: img2?.width, h: img2?.height },
            img3: { w: img3?.width, h: img3?.height }
          };
        })()`,
        returnByValue: true
      });
      console.log(url.split('/').pop(), JSON.stringify(res.result.value, null, 2));
      pws.close();
    }
    ws.close();
  } finally {
    chrome.kill();
  }
}
measure();
