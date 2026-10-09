const sharp = require('sharp');

async function testExtraction() {
  const img = sharp('public/assets/roofing-walling/atap/ecosnap-fixing-snap-clean.png');
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;

  // Let's do a flood fill starting from border of image
  const visited = new Uint8Array(w * h);
  const queue = [];

  // Seed borders
  for (let x = 0; x < w; x++) {
    queue.push(0 * w + x);
    visited[0 * w + x] = 1;
    queue.push((h - 1) * w + x);
    visited[(h - 1) * w + x] = 1;
  }
  for (let y = 0; y < h; y++) {
    queue.push(y * w + 0);
    visited[y * w + 0] = 1;
    queue.push(y * w + (w - 1));
    visited[y * w + (w - 1)] = 1;
  }

  // Threshold: any pixel connected to outside with r,g,b > 245 (or alpha == 0)
  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = Math.floor(curr / w);

    const neighbors = [
      [cx-1, cy], [cx+1, cy], [cx, cy-1], [cx, cy+1]
    ];
    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const nidx = ny * w + nx;
        if (!visited[nidx]) {
          const idx = nidx * 4;
          const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
          if (a === 0 || (r >= 244 && g >= 244 && b >= 244)) {
            visited[nidx] = 1;
            queue.push(nidx);
          }
        }
      }
    }
  }

  // Check unvisited pixels
  let unvisitedCount = 0;
  let minX = w, maxX = 0, minY = h, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (!visited[idx]) {
        unvisitedCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  console.log('Flood fill result:', { unvisitedCount, minX, maxX, minY, maxY, w: maxX - minX + 1, h: maxY - minY + 1 });
}
testExtraction();
