const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const configs = [
  {
    name: 'genteng-cakra',
    ramp: {
      shadow: [18, 55, 130],
      mid: [38, 105, 185],
      high: [70, 140, 215],
      peak: [110, 175, 235]
    }
  },
  {
    name: 'genteng-klasik',
    ramp: {
      shadow: [65, 15, 20],
      mid: [125, 38, 45],
      high: [160, 65, 72],
      peak: [185, 95, 102]
    }
  },
  {
    name: 'genteng-rocky',
    ramp: {
      shadow: [110, 25, 18],
      mid: [195, 50, 35],
      high: [225, 80, 58],
      peak: [240, 115, 90]
    }
  },
  {
    name: 'genteng-toratora',
    ramp: {
      shadow: [55, 38, 32],
      mid: [110, 78, 65],
      high: [138, 102, 88],
      peak: [160, 122, 108]
    }
  }
];

const cards = [
  'card-tampungan-clean',
  'card-sambungan-clean',
  'card-dayaalir-clean'
];

// Fill internal transparent holes within any vertical column bounded by solid pixels
function fillInternalHoles(buffer, width, height) {
  const out = Buffer.from(buffer);

  for (let x = 0; x < width; x++) {
    let topY = -1, botY = -1;
    for (let y = 0; y < height; y++) {
      if (out[(y * width + x) * 4 + 3] > 40) {
        if (topY === -1) topY = y;
        botY = y;
      }
    }

    if (topY !== -1 && botY - topY > 2) {
      for (let y = topY; y <= botY; y++) {
        const idx = (y * width + x) * 4;
        if (out[idx + 3] < 40) {
          // Fill from top neighbor or bottom neighbor
          let sampleY = y > topY ? y - 1 : botY;
          while (sampleY >= topY && out[(sampleY * width + x) * 4 + 3] < 40) {
            sampleY--;
          }
          if (sampleY < topY) sampleY = botY;
          const sIdx = (sampleY * width + x) * 4;

          out[idx] = out[sIdx];
          out[idx + 1] = out[sIdx + 1];
          out[idx + 2] = out[sIdx + 2];
          out[idx + 3] = 255;
        }
      }
    }
  }

  return out;
}

async function colorize(srcPath, ramp) {
  const { data, info } = await sharp(srcPath).raw().toBuffer({ resolveWithObject: true });
  
  // 1. Fill internal transparent holes so no white card background peeks through inside the tile
  const filled = fillInternalHoles(data, info.width, info.height);

  // 2. Measure luminance range among solid pixels
  let minLum = 1.0, maxLum = 0.0;
  for (let i = 0; i < filled.length; i += 4) {
    if (filled[i + 3] > 60) {
      const lum = (0.299 * filled[i] + 0.587 * filled[i + 1] + 0.114 * filled[i + 2]) / 255;
      if (lum < minLum) minLum = lum;
      if (lum > maxLum) maxLum = lum;
    }
  }

  if (maxLum - minLum < 0.1) {
    minLum = 0.4; maxLum = 0.95;
  }

  const out = Buffer.alloc(filled.length);
  for (let i = 0; i < filled.length; i += 4) {
    const a = filled[i + 3];
    if (a < 15) {
      out[i] = 0; out[i + 1] = 0; out[i + 2] = 0; out[i + 3] = 0;
      continue;
    }

    const rawLum = (0.299 * filled[i] + 0.587 * filled[i + 1] + 0.114 * filled[i + 2]) / 255;
    const norm = Math.max(0, Math.min(1, (rawLum - minLum) / (maxLum - minLum)));
    const t = Math.pow(norm, 1.1);

    let r, g, b;
    if (t < 0.45) {
      const u = t / 0.45;
      r = ramp.shadow[0] + u * (ramp.mid[0] - ramp.shadow[0]);
      g = ramp.shadow[1] + u * (ramp.mid[1] - ramp.shadow[1]);
      b = ramp.shadow[2] + u * (ramp.mid[2] - ramp.shadow[2]);
    } else if (t < 0.8) {
      const u = (t - 0.45) / 0.35;
      r = ramp.mid[0] + u * (ramp.high[0] - ramp.mid[0]);
      g = ramp.mid[1] + u * (ramp.high[1] - ramp.mid[1]);
      b = ramp.mid[2] + u * (ramp.high[2] - ramp.mid[2]);
    } else {
      const u = (t - 0.8) / 0.2;
      r = ramp.high[0] + u * (ramp.peak[0] - ramp.high[0]);
      g = ramp.high[1] + u * (ramp.peak[1] - ramp.high[1]);
      b = ramp.high[2] + u * (ramp.peak[2] - ramp.high[2]);
    }

    out[i] = Math.round(r);
    out[i + 1] = Math.round(g);
    out[i + 2] = Math.round(b);
    out[i + 3] = a;
  }

  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
}

async function run() {
  const targetDir = path.join(__dirname, '../public/assets/roofing-walling/genteng');
  for (const cfg of configs) {
    for (const card of cards) {
      const srcFile = path.join(targetDir, `${cfg.name}-${card}.png`);
      if (!fs.existsSync(srcFile)) {
        console.log('Skipping missing:', srcFile);
        continue;
      }
      const colorized = await colorize(srcFile, cfg.ramp);
      const pngBuf = await colorized.png({ compressionLevel: 9 }).toBuffer();
      const webpBuf = await sharp(pngBuf).webp({ quality: 92 }).toBuffer();
      
      const outPng = path.join(targetDir, `${cfg.name}-${card}.png`);
      const outWebp = path.join(targetDir, `${cfg.name}-${card}.webp`);
      fs.writeFileSync(outPng, pngBuf);
      fs.writeFileSync(outWebp, webpBuf);
      console.log(`Updated ${cfg.name}-${card} (Cleaned holes & rich saturated colors)`);

      const outputDir = path.join(__dirname, '../.output/public/assets/roofing-walling/genteng');
      if (fs.existsSync(outputDir)) {
        fs.writeFileSync(path.join(outputDir, `${cfg.name}-${card}.png`), pngBuf);
        fs.writeFileSync(path.join(outputDir, `${cfg.name}-${card}.webp`), webpBuf);
      }
    }
  }
  console.log('All genteng cards successfully processed with no holes and no white blotches!');
}

run().catch(console.error);
