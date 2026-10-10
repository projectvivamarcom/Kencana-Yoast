const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function isolateAndClean(inputBuffer, width, height, options = {}) {
  const threshold = options.threshold || 248;
  const visited = new Uint8Array(width * height);
  const queue = [];

  // Seed 4 borders for white background flood fill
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

  // Identify solid non-visited pixels
  const isSolid = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    if (!visited[i]) {
      const pidx = i * 4;
      const a = inputBuffer[pidx + 3];
      if (a >= 20) isSolid[i] = 1;
    }
  }

  // Connected components to eliminate text / small artifacts (< minComponentSize)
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

  // Anti-aliased edge smoothing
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

const productConfigs = [
  {
    name: 'econine',
    master: 'public/assets/img/detil-produk-econine.webp',
    c1: { left: 40, top: 180, width: 960, height: 320 },
    c2: { left: 1060, top: 120, width: 800, height: 210, feather: 25 },
    c3: { left: 1060, top: 400, width: 800, height: 370 }
  },
  {
    name: 'ecotrim',
    master: 'public/assets/img/detil-produk-ecotrim.webp',
    c1: { left: 30, top: 250, width: 980, height: 350 },
    c2: { left: 1060, top: 125, width: 800, height: 270, feather: 25 },
    c3: { left: 1060, top: 415, width: 800, height: 365 }
  },
  {
    name: 'gelombang-bulat',
    master: 'public/assets/img/detil-produk-gelombang-bulat.webp',
    c1: { left: 150, top: 140, width: 750, height: 400 },
    c2: { left: 1060, top: 50, width: 800, height: 260, feather: 25 },
    c3: { left: 1150, top: 520, width: 720, height: 220 }
  },
  {
    name: 'kr3',
    master: 'public/assets/img/detil-produk-kr3.webp',
    c1: { left: 50, top: 280, width: 950, height: 220 },
    c2: { left: 1060, top: 100, width: 800, height: 240, feather: 25 },
    c3: { left: 1100, top: 460, width: 770, height: 280 }
  },
  {
    name: 'kr5',
    master: 'public/assets/img/detil-produk-kr5.webp',
    c1: { left: 60, top: 240, width: 920, height: 240 },
    c2: { left: 1060, top: 120, width: 800, height: 220, feather: 25 },
    c3: { left: 1100, top: 440, width: 770, height: 290 }
  },
  {
    name: 'kr9',
    master: 'public/assets/img/detil-produk-kr9.webp',
    c1: { left: 80, top: 230, width: 900, height: 330 },
    c2: { left: 1060, top: 100, width: 800, height: 230, feather: 25 },
    c3: { left: 1100, top: 440, width: 770, height: 290 }
  },
  {
    name: 'kr12',
    master: 'public/assets/img/detil-produk-kr12.webp',
    c1: { left: 60, top: 160, width: 940, height: 380 },
    c2: { left: 1060, top: 100, width: 800, height: 230, feather: 25 },
    c3: { left: 1060, top: 400, width: 800, height: 350 }
  },
  {
    name: 'trimlock',
    master: 'public/assets/img/detil-produk-trimlock.webp',
    c1: { left: 50, top: 200, width: 930, height: 290 },
    c2: { left: 1060, top: 100, width: 800, height: 230, feather: 25 },
    c3: { left: 1100, top: 440, width: 770, height: 300 }
  },
  {
    name: 'upvc',
    master: 'public/assets/img/detil-produk-upvc.webp',
    c1: { left: 60, top: 120, width: 930, height: 420 },
    c2: { left: 1060, top: 120, width: 800, height: 200, feather: 25 },
    c3: { left: 1150, top: 400, width: 730, height: 340 }
  },
  {
    name: 'lengkung-flora',
    master: 'public/assets/img/detil-produk-lengkung-flora.webp',
    c1: { left: 150, top: 130, width: 750, height: 440 },
    c2: { left: 1100, top: 50, width: 770, height: 350, feather: 25 },
    c3: { left: 1060, top: 400, width: 800, height: 370 }
  },
  {
    name: 'ecospan',
    master: 'public/assets/img/detil-produk-ecospan.webp',
    c1: { left: 40, top: 300, width: 950, height: 230 },
    c2: { left: 1060, top: 80, width: 800, height: 310, feather: 25 },
    c3: { left: 1060, top: 410, width: 800, height: 350 }
  }
];

async function saveBoth(sharpInstance, targetDir, baseName) {
  const pngPath = path.join(targetDir, baseName + '.png');
  const webpPath = path.join(targetDir, baseName + '.webp');

  const buf = await sharpInstance.png({ quality: 95 }).toBuffer();
  fs.writeFileSync(pngPath, buf);

  // Also save lossless transparent webp
  const webpBuf = await sharp(buf).webp({ lossless: true, quality: 100 }).toBuffer();
  fs.writeFileSync(webpPath, webpBuf);

  // Sync to .output if exists
  const outputDir = path.join('.output', targetDir);
  if (fs.existsSync(outputDir)) {
    fs.writeFileSync(path.join(outputDir, baseName + '.png'), buf);
    fs.writeFileSync(path.join(outputDir, baseName + '.webp'), webpBuf);
  }
}

async function processAll() {
  const targetDir = 'public/assets/roofing-walling/atap';

  for (const cfg of productConfigs) {
    console.log(`Processing ${cfg.name}...`);
    if (!fs.existsSync(cfg.master)) {
      console.log(`  Master ${cfg.master} not found, skipping.`);
      continue;
    }

    // --- Card 1: Sheet ---
    const c1Raw = await sharp(cfg.master).extract(cfg.c1).raw().toBuffer({ resolveWithObject: true });
    const c1Clean = await isolateAndClean(c1Raw.data, c1Raw.info.width, c1Raw.info.height);
    const c1Trimmed = await c1Clean.trim();
    await saveBoth(c1Trimmed, targetDir, `${cfg.name}-card-tampungan-clean`);
    await saveBoth(c1Trimmed, targetDir, `${cfg.name}-showcase-tampungan-luas`);

    // --- Card 2: Seam ---
    const c2Raw = await sharp(cfg.master).extract(cfg.c2).raw().toBuffer({ resolveWithObject: true });
    const c2Clean = await isolateAndClean(c2Raw.data, c2Raw.info.width, c2Raw.info.height);
    let c2Trimmed = await c2Clean.trim().toBuffer({ resolveWithObject: true });
    if (cfg.c2.feather) {
      const feathered = featherHorizontalEdges(c2Trimmed.data, c2Trimmed.info.width, c2Trimmed.info.height, cfg.c2.feather, cfg.c2.feather);
      c2Trimmed = await sharp(feathered, { raw: { width: c2Trimmed.info.width, height: c2Trimmed.info.height, channels: 4 } }).png().toBuffer({ resolveWithObject: true });
    }
    await saveBoth(sharp(c2Trimmed.data), targetDir, `${cfg.name}-card-sambungan-clean`);
    await saveBoth(sharp(c2Trimmed.data), targetDir, `${cfg.name}-showcase-sambungan-rapat`);

    // --- Card 3: Profile (Text cleanly removed) ---
    const c3Raw = await sharp(cfg.master).extract(cfg.c3).raw().toBuffer({ resolveWithObject: true });
    const c3Clean = await isolateAndClean(c3Raw.data, c3Raw.info.width, c3Raw.info.height);
    const c3Trimmed = await c3Clean.trim();
    await saveBoth(c3Trimmed, targetDir, `${cfg.name}-card-dayaalir-clean`);
    await saveBoth(c3Trimmed, targetDir, `${cfg.name}-showcase-dayaalir`);

    console.log(`  Done ${cfg.name}!`);
  }

  // Duplicate kr9 to kr10
  console.log('Duplicating KR9 assets to KR10...');
  for (const suffix of ['card-tampungan-clean', 'showcase-tampungan-luas', 'card-sambungan-clean', 'showcase-sambungan-rapat', 'card-dayaalir-clean', 'showcase-dayaalir']) {
    for (const ext of ['.png', '.webp']) {
      const srcFile = path.join(targetDir, `kr9-${suffix}${ext}`);
      const dstFile = path.join(targetDir, `kr10-${suffix}${ext}`);
      if (fs.existsSync(srcFile)) {
        fs.copyFileSync(srcFile, dstFile);
        const outDst = path.join('.output', dstFile);
        if (fs.existsSync(path.dirname(outDst))) {
          fs.copyFileSync(srcFile, outDst);
        }
      }
    }
  }

  // Copy Ecospan legacy aliases so old paths also get clean images:
  console.log('Syncing Ecospan legacy aliases...');
  fs.copyFileSync(path.join(targetDir, 'ecospan-card-tampungan-clean.png'), path.join(targetDir, 'ecospan-tampungan-area.png'));
  fs.copyFileSync(path.join(targetDir, 'ecospan-card-sambungan-clean.png'), path.join(targetDir, 'ecospan-sambungan-rapat.png'));
  fs.copyFileSync(path.join(targetDir, 'ecospan-card-dayaalir-clean.png'), path.join(targetDir, 'ecospan-pengikat-kuat.png'));
  const outDir = path.join('.output', targetDir);
  if (fs.existsSync(outDir)) {
    fs.copyFileSync(path.join(targetDir, 'ecospan-card-tampungan-clean.png'), path.join(outDir, 'ecospan-tampungan-area.png'));
    fs.copyFileSync(path.join(targetDir, 'ecospan-card-sambungan-clean.png'), path.join(outDir, 'ecospan-sambungan-rapat.png'));
    fs.copyFileSync(path.join(targetDir, 'ecospan-card-dayaalir-clean.png'), path.join(outDir, 'ecospan-pengikat-kuat.png'));
  }

  // Generate Airclad ventilation profile
  console.log('Generating Airclad ventilation profile...');
  const aircladVent = await sharp('public/assets/roofing-walling/atap/airclad-banner.webp')
    .extract({ left: 750, top: 150, width: 1150, height: 850 })
    .resize({ width: 800 })
    .png({ quality: 95 })
    .toBuffer();
  fs.writeFileSync(path.join(targetDir, 'airclad-ventilasi.png'), aircladVent);
  if (fs.existsSync(outDir)) fs.writeFileSync(path.join(outDir, 'airclad-ventilasi.png'), aircladVent);

  // Generate Atap Lengkung crimp curve profile
  console.log('Generating Atap Lengkung crimp curve profile...');
  const atapLengkungCrimp = await sharp('public/assets/roofing-walling/atap/atap-lengkung-banner.webp')
    .extract({ left: 520, top: 100, width: 520, height: 480 })
    .png({ quality: 95 })
    .toBuffer();
  fs.writeFileSync(path.join(targetDir, 'atap-lengkung-crimp.png'), atapLengkungCrimp);
  if (fs.existsSync(outDir)) fs.writeFileSync(path.join(outDir, 'atap-lengkung-crimp.png'), atapLengkungCrimp);

  console.log('All roofing showcase assets generated successfully!');
}

processAll().catch(err => {
  console.error('Error during generation:', err);
  process.exit(1);
});

