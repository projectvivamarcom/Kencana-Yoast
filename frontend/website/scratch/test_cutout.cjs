const sharp = require('sharp');
const fs = require('fs');

async function cutout() {
  const { data, info } = await sharp('public/assets/pendukung/baut_roofing_epdm_hd.png')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  // Let's create an alpha mask
  // We can do a BFS/flood-fill from all 4 borders
  const visited = new Uint8Array(width * height);
  const queue = [];

  // Color distance helper
  function isBg(idx) {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];

    // Check if it's the wall (navy)
    if (b > 70 && b > r + 15 && b > g + 10) return true;
    if (r < 80 && g < 90 && b < 115 && (b >= r && b >= g)) return true;

    // Check if it's the gray table surface (low saturation, smooth grey)
    const maxVal = Math.max(r, g, b);
    const minVal = Math.min(r, g, b);
    const diff = maxVal - minVal;
    // Table is between ~95 and 180, diff is very small (< 15)
    if (diff < 15 && r > 90 && r < 185) {
      return true;
    }
    return false;
  }

  // Push border pixels that match background
  for (let x = 0; x < width; x++) {
    // top
    let idx = (0 * width + x) * channels;
    if (isBg(idx)) { visited[0 * width + x] = 1; queue.push([x, 0]); }
    // bottom
    idx = ((height - 1) * width + x) * channels;
    if (isBg(idx)) { visited[(height - 1) * width + x] = 1; queue.push([x, height - 1]); }
  }
  for (let y = 0; y < height; y++) {
    // left
    let idx = (y * width + 0) * channels;
    if (isBg(idx)) { visited[y * width + 0] = 1; queue.push([0, y]); }
    // right
    idx = (y * width + (width - 1)) * channels;
    if (isBg(idx)) { visited[y * width + (width - 1)] = 1; queue.push([width - 1, y]); }
  }

  // BFS
  let head = 0;
  while (head < queue.length) {
    const [cx, cy] = queue[head++];
    const neighbors = [
      [cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]
    ];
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

  // Apply visited to alpha
  for (let i = 0; i < width * height; i++) {
    if (visited[i]) {
      data[i * channels + 3] = 0; // transparent
    }
  }

  await sharp(data, { raw: { width, height, channels } })
    .png()
    .toFile('scratch/test_cutout_epdm.png');

  console.log('Saved scratch/test_cutout_epdm.png, flooded pixels:', queue.length);
}
cutout();
