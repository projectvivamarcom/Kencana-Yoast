const { spawn } = require('child_process');

async function checkLiveStyles() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9224',
    '--disable-gpu',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));

  try {
    const v = await (await fetch('http://127.0.0.1:9224/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 1;
    const cbs = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && cbs.has(m.id)) { cbs.get(m.id)(m.result); cbs.delete(m.id); } };
    await new Promise(r => ws.onopen = r);
    const send = (m, p = {}) => new Promise(res => { const i = id++; cbs.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });

    const target = await send('Target.createTarget', { url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-ecosnap/' });
    const pws = new WebSocket('ws://127.0.0.1:9224/devtools/page/' + target.targetId);
    const pcbs = new Map();
    let pid = 1;
    pws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pcbs.has(m.id)) { pcbs.get(m.id)(m.result); pcbs.delete(m.id); } };
    await new Promise(r => pws.onopen = r);
    const psend = (m, p = {}) => new Promise(res => { const i = pid++; pcbs.set(i, res); pws.send(JSON.stringify({ id: i, method: m, params: p })); });

    await psend('Page.enable');
    await psend('Runtime.enable');
    await new Promise(r => setTimeout(r, 8000));

    const info = await psend('Runtime.evaluate', {
      expression: `(() => {
        const el = document.querySelector(".elementor-element-bc5dae3");
        const s = window.getComputedStyle(el);
        const heading = document.querySelector(".elementor-element-6a5d5f6");
        const hs = heading ? window.getComputedStyle(heading) : {};
        const title = document.querySelector(".elementor-element-6a5d5f6 .elementor-heading-title");
        const ts = title ? window.getComputedStyle(title) : {};
        const btn = document.querySelector(".elementor-element-2027cc2 .elementor-button");
        const bs = btn ? window.getComputedStyle(btn) : {};
        const parent = el.parentElement;
        const ps = window.getComputedStyle(parent);
        
        return {
          banner: {
            bgImage: s.backgroundImage,
            bgColor: s.backgroundColor,
            bgSize: s.backgroundSize,
            bgPosition: s.backgroundPosition,
            bgRepeat: s.backgroundRepeat,
            minHeight: s.minHeight,
            padding: s.padding,
            alignItems: s.alignItems,
            justifyContent: s.justifyContent
          },
          parent: {
            bgColor: ps.backgroundColor
          },
          heading: {
            fontFamily: ts.fontFamily,
            fontSize: ts.fontSize,
            fontWeight: ts.fontWeight,
            lineHeight: ts.lineHeight,
            color: ts.color,
            textAlign: hs.textAlign,
            margin: ts.margin,
            padding: ts.padding,
            innerHTML: title ? title.innerHTML : ''
          },
          button: {
            fontFamily: bs.fontFamily,
            fontSize: bs.fontSize,
            fontWeight: bs.fontWeight,
            color: bs.color,
            bgColor: bs.backgroundColor,
            borderRadius: bs.borderRadius,
            boxShadow: bs.boxShadow,
            padding: bs.padding,
            text: btn ? btn.innerText.trim() : ''
          }
        };
      })()`,
      returnByValue: true
    });

    console.log(JSON.stringify(info.result.value, null, 2));

    pws.close();
    ws.close();
  } finally {
    chrome.kill();
  }
}
checkLiveStyles();

