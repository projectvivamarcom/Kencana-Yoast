const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Same isolateAndClean function that was proven in generate_all_roofing_showcases.cjs
async function isolateAndClean(inputBuffer, width, height, options = {}) {
  const threshold = options.threshold || 248;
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
          const r = inputBuffer[pidx];
          const g = inputBuffer[pidx + 1];
          const b = inputBuffer[pidx + 2];
          const a = inputBuffer[pidx + 3];

          if (a < 30 || (r >= threshold && g >= threshold && b >= threshold)) {
            visited[idx] = 1;
            queue.push(idx);
          }
        }
      }
    }
  }

  const isSolid = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    if (!visited[i]) {
      const pidx = i * 4;
      const a = inputBuffer[pidx + 3];
      if (a >= 20) isSolid[i] = 1;
    }
  }

  const minComponentSize = options.minComponentSize || 500;
  const compVisited = new Uint8Array(width * height);
  const keepPixel = new Uint8Array(width * height);

  for (let i = 0; i < width * height; i++) {
    if (isSolid[i] && !compVisited[i]) {
      const comp = [];
      const cQueue = [i];
      compVisited[i] = 1;
      let cHead = 0;
      while (cHead < cQueue.length) {
        const curr = cQueue[cHead++];
        comp.push(curr);
        const cx = curr % width;
        const cy = Math.floor(curr / width);
        const neighbors = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
        for (const [nx, ny] of neighbors) {
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const nidx = ny * width + nx;
            if (isSolid[nidx] && !compVisited[nidx]) {
              compVisited[nidx] = 1;
              cQueue.push(nidx);
            }
          }
        }
      }
      if (comp.length >= minComponentSize) {
        for (const idx of comp) keepPixel[idx] = 1;
      }
    }
  }

  const out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const pidx = idx * 4;
      const r = inputBuffer[pidx];
      const g = inputBuffer[pidx + 1];
      const b = inputBuffer[pidx + 2];
      const a = inputBuffer[pidx + 3];

      if (!keepPixel[idx] || a < 15) {
        out[pidx] = 0;
        out[pidx + 1] = 0;
        out[pidx + 2] = 0;
        out[pidx + 3] = 0;
      } else {
        const neighbors = [
          [x - 1, y], [x + 1, y],
          [x, y - 1], [x, y + 1]
        ];
        const hasBackgroundNeighbor = neighbors.some(
          ([nx, ny]) => nx >= 0 && nx < width && ny >= 0 && ny < height && !keepPixel[ny * width + nx]
        );

        if (hasBackgroundNeighbor && r >= 235 && g >= 235 && b >= 235) {
          const avg = (r + g + b) / 3;
          const alpha = Math.max(30, Math.min(220, Math.round((250 - avg) / 15 * 190 + 30)));
          const darkened = Math.round(avg * 0.90);
          out[pidx] = darkened;
          out[pidx + 1] = darkened;
          out[pidx + 2] = darkened;
          out[pidx + 3] = alpha;
        } else {
          out[pidx] = r;
          out[pidx + 1] = g;
          out[pidx + 2] = b;
          out[pidx + 3] = a;
        }
      }
    }
  }

  return sharp(out, { raw: { width, height, channels: 4 } });
}

function featherHorizontalEdges(buffer, width, height, leftFeather = 0, rightFeather = 0) {
  const out = Buffer.from(buffer);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let factor = 1.0;
      if (leftFeather > 0 && x < leftFeather) {
        factor = x / leftFeather;
      } else if (rightFeather > 0 && x > width - rightFeather) {
        factor = (width - x) / rightFeather;
      }
      if (factor < 1.0) {
        const idx = (y * width + x) * 4;
        out[idx + 3] = Math.round(out[idx + 3] * factor);
      }
    }
  }
  return out;
}

const gentengConfigs = [
  {
    name: 'genteng-cakra',
    master: 'public/assets/img/detil-produk-genteng-cakra.webp',
    c1: { left: 80, top: 180, width: 900, height: 380 },
    c2: { left: 1140, top: 195, width: 720, height: 95, feather: 20 },
    c3: { left: 1300, top: 400, width: 620, height: 400 }
  },
  {
    name: 'genteng-klasik',
    master: 'public/assets/img/detil-produk-genteng-klasik.webp',
    c1: { left: 120, top: 250, width: 820, height: 300 },
    c2: { left: 1140, top: 230, width: 720, height: 80, feather: 20 },
    c3: { left: 1300, top: 400, width: 620, height: 380 }
  },
  {
    name: 'genteng-toratora',
    master: 'public/assets/img/detil-produk-genteng-tora-tora.webp',
    c1: { left: 100, top: 240, width: 870, height: 310 },
    c2: { left: 1140, top: 205, width: 720, height: 85, feather: 20 },
    c3: { left: 1300, top: 400, width: 620, height: 350 }
  }
];

async function testExtract() {
  const testDir = 'scratch/test_genteng';
  if (!fs.existsSync(testDir)) fs.mkdirSync(testDir, { recursive: true });

  for (const cfg of gentengConfigs) {
    console.log(`Extracting ${cfg.name}...`);
    // Card 1
    const c1Raw = await sharp(cfg.master).extract(cfg.c1).raw().toBuffer({ resolveWithObject: true });
    const c1Clean = await isolateAndClean(c1Raw.data, c1Raw.info.width, c1Raw.info.height);
    const c1Trimmed = await c1Clean.trim();
    await c1Trimmed.png().toFile(path.join(testDir, `${cfg.name}-card-tampungan-clean.png`));

    // Card 2
    const c2Raw = await sharp(cfg.master).extract(cfg.c2).raw().toBuffer({ resolveWithObject: true });
    const c2Clean = await isolateAndClean(c2Raw.data, c2Raw.info.width, c2Raw.info.height);
    let c2Trimmed = await c2Clean.trim().toBuffer({ resolveWithObject: true });
    if (cfg.c2.feather) {
      const feathered = featherHorizontalEdges(c2Trimmed.data, c2Trimmed.info.width, c2Trimmed.info.height, cfg.c2.feather, cfg.c2.feather);
      c2Trimmed = await sharp(feathered, { raw: { width: c2Trimmed.info.width, height: c2Trimmed.info.height, channels: 4 } }).png().toBuffer({ resolveWithObject: true });
    }
    await sharp(c2Trimmed.data).png().toFile(path.join(testDir, `${cfg.name}-card-sambungan-clean.png`));

    // Card 3
    const c3Raw = await sharp(cfg.master).extract(cfg.c3).raw().toBuffer({ resolveWithObject: true });
    const c3Clean = await isolateAndClean(c3Raw.data, c3Raw.info.width, c3Raw.info.height);
    const c3Trimmed = await c3Clean.trim();
    await c3Trimmed.png().toFile(path.join(testDir, `${cfg.name}-card-dayaalir-clean.png`));
    console.log(`Done ${cfg.name}`);
  }
}

testExtract().catch(console.error);

