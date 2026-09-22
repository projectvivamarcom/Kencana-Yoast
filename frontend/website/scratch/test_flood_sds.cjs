const sharp = require('sharp');

async function cutoutSds() {
  const { data, info } = await sharp('public/assets/img/baut-sds.jpg')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const visited = new Uint8Array(width * height);
  const queue = [];

  function isBg(idx) {
    const r = data[idx];
    const g = data[idx+1];
    const b = data[idx+2];
    const maxVal = Math.max(r, g, b);
    const minVal = Math.min(r, g, b);
    // Background is off-white studio paper: r > 215, g > 215, b > 215, diff < 15
    // Soft shadow is slightly darker: r > 185, g > 185, b > 185, diff < 10
    if (minVal > 215 && (maxVal - minVal) < 15) return true;
    if (minVal > 180 && (maxVal - minVal) < 10) return true;
    return false;
  }

  // Push border pixels
  for (let x = 0; x < width; x++) {
    let idx = x * channels;
    if (isBg(idx)) { visited[x] = 1; queue.push([x, 0]); }
    idx = ((height - 1) * width + x) * channels;
    if (isBg(idx)) { visited[(height - 1) * width + x] = 1; queue.push([x, height - 1]); }
  }
  for (let y = 0; y < height; y++) {
    let idx = (y * width) * channels;
    if (isBg(idx)) { visited[y * width] = 1; queue.push([0, y]); }
    idx = (y * width + width - 1) * channels;
    if (isBg(idx)) { visited[y * width + width - 1] = 1; queue.push([width - 1, y]); }
  }

  let head = 0;
  while (head < queue.length) {
    const [cx, cy] = queue[head++];
    const neighbors = [[cx+1, cy], [cx-1, cy], [cx, cy+1], [cx, cy-1]];
    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const npos = ny * width + nx;
        if (!visited[npos]) {
          const nidx = npos * channels;
          if (isBg(nidx)) {
            visited[npos] = 1;
            queue.push([nx, ny]);
          }
        }
      }
    }
  }

  // Apply transparency with edge smoothing
  for (let i = 0; i < width * height; i++) {
    if (visited[i]) {
      data[i * channels + 3] = 0;
    }
  }

  await sharp(data, { raw: { width, height, channels } })
    .png()
    .toFile('scratch/test_cutout_sds.png');

  console.log('Saved scratch/test_cutout_sds.png, flooded:', queue.length);
}
cutoutSds();
