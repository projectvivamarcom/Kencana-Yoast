const { spawn } = require('child_process');
const fs = require('fs');

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--window-size=1440,1200',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 1500));

  try {
    const versionRes = await fetch('http://127.0.0.1:9222/json/version');
    const versionData = await versionRes.json();
    const wsUrl = versionData.webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    let id = 1;
    const callbacks = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && callbacks.has(msg.id)) {
        callbacks.get(msg.id)(msg.result);
        callbacks.delete(msg.id);
      }
    };

    await new Promise(r => ws.onopen = r);

    const send = (method, params = {}) => new Promise((resolve) => {
      const reqId = id++;
      callbacks.set(reqId, resolve);
      ws.send(JSON.stringify({ id: reqId, method, params }));
    });

    // Create target
    const target = await send('Target.createTarget', { url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-ecosnap/' });
    const pageWs = new WebSocket(`ws://127.0.0.1:9222/devtools/page/${target.targetId}`);
    const pageCallbacks = new Map();
    let pageId = 1;
    pageWs.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id && pageCallbacks.has(msg.id)) {
        pageCallbacks.get(msg.id)(msg.result);
        pageCallbacks.delete(msg.id);
      }
    };
    await new Promise(r => pageWs.onopen = r);

    const pageSend = (method, params = {}) => new Promise((resolve) => {
      const reqId = pageId++;
      pageCallbacks.set(reqId, resolve);
      pageWs.send(JSON.stringify({ id: reqId, method, params }));
    });

    await pageSend('Page.enable');
    await pageSend('DOM.enable');

    console.log('Waiting for page load...');
    await new Promise(r => setTimeout(r, 6000));

    // Find element bc5dae3
    const doc = await pageSend('DOM.getDocument');
    const nodeRes = await pageSend('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '.elementor-element-bc5dae3' });
    console.log('Node id:', nodeRes.nodeId);

    const box = await pageSend('DOM.getBoxModel', { nodeId: nodeRes.nodeId });
    console.log('Box model:', box.model.border);

    // Take screenshot of the element
    const quad = box.model.border;
    // quad is [x1, y1, x2, y2, x3, y3, x4, y4]
    const minX = Math.min(quad[0], quad[2], quad[4], quad[6]);
    const minY = Math.min(quad[1], quad[3], quad[5], quad[7]);
    const maxX = Math.max(quad[0], quad[2], quad[4], quad[6]);
    const maxY = Math.max(quad[1], quad[3], quad[5], quad[7]);

    const screenshot = await pageSend('Page.captureScreenshot', {
      format: 'png',
      clip: {
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        scale: 1
      }
    });

    fs.writeFileSync('frontend/website/scratch/live_banner_element.png', Buffer.from(screenshot.data, 'base64'));
    console.log('Saved live_banner_element.png');

    pageWs.close();
    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    chrome.kill();
  }
}

capture();

