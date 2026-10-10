const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function testIsolate(srcFile, outFile, threshold = 230) {
  const { data, info } = await sharp(srcFile).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // Let's inspect the pixels
  // In gambar-nok-cropping.jpg: the background is a smooth gray-white gradient (values 160-250)
  // The product metal is brighter or has edges.
  // Let's test a flood fill from borders with adaptive color similarity!
  const visited = new Uint8Array(width * height);
  const queue = [];

  // Seed borders
  for (let x = 0; x < width; x++) {
    queue.push(0 * width + x); visited[0 * width + x] = 1;
    queue.push((height - 1) * width + x); visited[(height - 1) * width + x] = 1;
  }
  for (let y = 0; y < height; y++) {
    queue.push(y * width + 0); visited[y * width + 0] = 1;
    queue.push(y * width + (width - 1)); visited[y * width + (width - 1)] = 1;
  }

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);

    const neighbors = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nidx = ny * width + nx;
        if (!visited[nidx]) {
          const pidx = nidx * 4;
          const r = data[pidx], g = data[pidx + 1], b = data[pidx + 2];
          // Gradient background is largely grayscale: |r-g| < 10 && |g-b| < 10
          // And either very bright (near light source) or smooth gradient
          // Let's check difference with current pixel
          const cpidx = curr * 4;
          const cr = data[cpidx], cg = data[cpidx + 1], cb = data[cpidx + 2];
          const diff = Math.max(Math.abs(r - cr), Math.abs(g - cg), Math.abs(b - cb));
          const isNeutral = Math.abs(r - g) < 15 && Math.abs(g - b) < 15;
          
          // If smooth gradient neighbor and neutral, queue
          // Stop at strong product edges (diff > 4 or sharp shadow)
          if (isNeutral && diff <= 2) {
            visited[nidx] = 1;
            queue.push(nidx);
          }
        }
      }
    }
  }

  const out = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const pidx = i * 4;
    if (visited[i]) {
      out[pidx] = 0; out[pidx+1] = 0; out[pidx+2] = 0; out[pidx+3] = 0;
    } else {
      out[pidx] = data[pidx]; out[pidx+1] = data[pidx+1]; out[pidx+2] = data[pidx+2]; out[pidx+3] = 255;
    }
  }

  await sharp(out, { raw: { width, height, channels: 4 } }).trim().png().toFile(outFile);
  console.log(`Saved ${outFile}`);
}

async function run() {
  await testIsolate(
    path.join(__dirname, 'candidates/gambar-nok-cropping.jpg'),
    path.join(__dirname, 'test_isolated_cropping.png')
  );
  await testIsolate(
    path.join(__dirname, 'candidates/Group-48096751-2-1-1-scaled.jpg'),
    path.join(__dirname, 'test_isolated_standart.png')
  );
}

run();
