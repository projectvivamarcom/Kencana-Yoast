const { spawn } = require('child_process');

async function inspectDom() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9252',
    '--disable-gpu',
    '--window-size=1366,768',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9252/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pws = new WebSocket('ws://127.0.0.1:9252/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');

    const urls = [
      { name: 'pintu-ruangan', url: 'http://localhost:3000/detail-produk-dekoratif-pintu-ruangan/' },
      { name: 'talang', url: 'http://localhost:3000/detail-produk-pendukung-talang' },
      { name: 'green-house', url: 'http://localhost:3000/detail-produk-struktural-green-house-spring-clip' }
    ];

    for (const u of urls) {
      await psend('Page.navigate', { url: u.url });
      await new Promise(r => setTimeout(r, 1500));

      const res = await psend('Runtime.evaluate', {
        expression: `(() => {
          const sections = Array.from(document.querySelectorAll('section'));
          const s = sections.find(sec => {
            const style = window.getComputedStyle(sec);
            return style.backgroundImage && (
              style.backgroundImage.includes('pintu') ||
              style.backgroundImage.includes('Group-48096616') ||
              style.backgroundImage.includes('spring') ||
              style.backgroundImage.includes('SPRING')
            );
          });
          if (!s) return 'Section not found';
          const h2 = s.querySelector('h2');
          const btn = s.querySelector('button, a.btn-figma');
          const sRect = s.getBoundingClientRect();
          const h2Rect = h2 ? h2.getBoundingClientRect() : null;
          const btnRect = btn ? btn.getBoundingClientRect() : null;
          return {
            h2Text: h2 ? h2.textContent.trim().replace(/\\s+/g, ' ') : '',
            h2Box: h2Rect ? { x: Math.round(h2Rect.x), y: Math.round(h2Rect.y), w: Math.round(h2Rect.width), h: Math.round(h2Rect.height) } : null,
            btnBox: btnRect ? { x: Math.round(btnRect.x), y: Math.round(btnRect.y), w: Math.round(btnRect.width), h: Math.round(btnRect.height) } : null,
            sectionHeight: Math.round(sRect.height)
          };
        })()`,
        returnByValue: true
      });
      console.log(u.name, JSON.stringify(res.result.value));
    }

    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}

inspectDom();

