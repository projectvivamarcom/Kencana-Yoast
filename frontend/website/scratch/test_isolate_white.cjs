const sharp = require('sharp');
const path = require('path');

async function isolateWhite(inputPath, outputPath, threshold = 250) {
  const { data, info } = await sharp(inputPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // Flood fill from all 4 borders to remove outer white/near-white background
  const visited = new Uint8Array(width * height);
  const queue = [];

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

    const neighbors = [
      [cx - 1, cy], [cx + 1, cy],
      [cx, cy - 1], [cx, cy + 1]
    ];

    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const idx = ny * width + nx;
        if (!visited[idx]) {
          const pidx = idx * 4;
          const r = data[pidx], g = data[pidx+1], b = data[pidx+2], a = data[pidx+3];
          if (a < 30 || (r >= threshold && g >= threshold && b >= threshold)) {
            visited[idx] = 1;
            queue.push(idx);
          }
        }
      }
    }
  }

  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const pidx = idx * 4;
      const r = data[pidx], g = data[pidx+1], b = data[pidx+2], a = data[pidx+3];

      if (visited[idx] || a < 15) {
        out[pidx] = 0; out[pidx+1] = 0; out[pidx+2] = 0; out[pidx+3] = 0;
      } else {
        // Anti-aliased edge smoothing for boundary pixels
        const neighbors = [[x-1, y], [x+1, y], [x, y-1], [x, y+1]];
        const hasBgNeighbor = neighbors.some(([nx, ny]) => nx >= 0 && nx < width && ny >= 0 && ny < height && visited[ny * width + nx]);
        if (hasBgNeighbor && r >= 235 && g >= 235 && b >= 235) {
          const avg = (r + g + b) / 3;
          const alpha = Math.max(30, Math.min(220, Math.round((250 - avg) / 15 * 190 + 30)));
          out[pidx] = Math.round(avg * 0.9);
          out[pidx+1] = Math.round(avg * 0.9);
          out[pidx+2] = Math.round(avg * 0.9);
          out[pidx+3] = alpha;
        } else {
          out[pidx] = r; out[pidx+1] = g; out[pidx+2] = b; out[pidx+3] = a;
        }
      }
    }
  }

  // Trim transparent padding and save
  await sharp(out, { raw: { width, height, channels: 4 } })
    .trim()
    .png()
    .toFile(outputPath);
  console.log(`Saved isolated: ${outputPath}`);
}

async function run() {
  await isolateWhite(
    path.join(__dirname, 'container_787_images/nokcropping.png'),
    path.join(__dirname, 'test_clean_nokcropping_c1.png')
  );
  await isolateWhite(
    path.join(__dirname, 'container_787_images/nok-atap-standart.jpg'),
    path.join(__dirname, 'test_clean_nokstandart_c1.png')
  );
  await isolateWhite(
    path.join(__dirname, 'container_787_images/nokbulat.png'),
    path.join(__dirname, 'test_clean_nokbulat_c3.png')
  );
  await isolateWhite(
    path.join(__dirname, 'container_787_images/atap-lengkung.png'),
    path.join(__dirname, 'test_clean_ataplengkung_c2.png')
  );
  await isolateWhite(
    path.join(__dirname, 'container_787_images/nok-spc.png'),
    path.join(__dirname, 'test_clean_nokspc_c2.png')
  );
  await isolateWhite(
    path.join(__dirname, 'container_787_images/turbin-ventilator.png'),
    path.join(__dirname, 'test_clean_turbinventilator_c3.png')
  );
}

run();
