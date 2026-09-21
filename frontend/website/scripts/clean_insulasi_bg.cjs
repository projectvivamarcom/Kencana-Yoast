const sharp = require('sharp');

async function cleanBackground() {
  const img = sharp('public/assets/pendukung/insulasi_showcase_hd.png');
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  const inChannels = info.channels;
  
  // Create output RGBA buffer
  const outData = Buffer.alloc(w * h * 4);
  const visited = new Uint8Array(w * h);
  
  function isBg(x, y) {
    const idx = (y * w + x) * inChannels;
    const r = data[idx], g = data[idx+1], b = data[idx+2];
    // Background is near white (r > 240 && g > 240 && b > 240)
    return r > 240 && g > 240 && b > 240;
  }
  
  // Flood fill queue using Int32Array for performance
  const queueX = new Int32Array(w * h);
  const queueY = new Int32Array(w * h);
  let qLen = 0;
  
  // Seed all borders
  for (let x = 0; x < w; x++) {
    if (isBg(x, 0)) { queueX[qLen] = x; queueY[qLen] = 0; visited[x] = 1; qLen++; }
    if (isBg(x, h - 1)) { queueX[qLen] = x; queueY[qLen] = h - 1; visited[(h - 1) * w + x] = 1; qLen++; }
  }
  for (let y = 0; y < h; y++) {
    if (isBg(0, y)) { queueX[qLen] = 0; queueY[qLen] = y; visited[y * w] = 1; qLen++; }
    if (isBg(w - 1, y)) { queueX[qLen] = w - 1; queueY[qLen] = y; visited[y * w + w - 1] = 1; qLen++; }
  }
  
  // Flood fill
  let head = 0;
  while (head < qLen) {
    const cx = queueX[head];
    const cy = queueY[head];
    head++;
    
    // 4 neighbors
    const neighbors = [
      [cx - 1, cy], [cx + 1, cy],
      [cx, cy - 1], [cx, cy + 1]
    ];
    for (let i = 0; i < 4; i++) {
      const nx = neighbors[i][0];
      const ny = neighbors[i][1];
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const nidx = ny * w + nx;
        if (!visited[nidx] && isBg(nx, ny)) {
          visited[nidx] = 1;
          queueX[qLen] = nx;
          queueY[qLen] = ny;
          qLen++;
        }
      }
    }
  }
  
  // Copy to outData
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const inIdx = (y * w + x) * inChannels;
      const outIdx = (y * w + x) * 4;
      outData[outIdx] = data[inIdx];
      outData[outIdx + 1] = data[inIdx + 1];
      outData[outIdx + 2] = data[inIdx + 2];
      
      if (visited[y * w + x]) {
        outData[outIdx + 3] = 0; // Transparent
      } else {
        outData[outIdx + 3] = 255; // Solid
      }
    }
  }
  
  await sharp(outData, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 5 })
    .png({ quality: 95, compressionLevel: 8 })
    .toFile('public/assets/pendukung/insulasi_showcase_hd_clean.png');
    
  console.log('Saved public/assets/pendukung/insulasi_showcase_hd_clean.png');
}

cleanBackground();
