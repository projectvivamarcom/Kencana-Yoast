const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, '../public/assets/roofing-walling/genteng');
const outputDir = path.join(__dirname, '../.output/public/assets/roofing-walling/genteng');

const configs = [
  {
    name: 'genteng-cakra',
    ramp: {
      shadow: [18, 65, 145],
      mid: [42, 115, 195],
      high: [110, 175, 240],
      peak: [225, 242, 255]
    }
  },
  {
    name: 'genteng-toratora',
    ramp: {
      shadow: [50, 35, 28],
      mid: [135, 95, 75],
      high: [185, 145, 120],
      peak: [225, 195, 175]
    }
  },
  {
    name: 'genteng-klasik',
    ramp: {
      shadow: [65, 15, 20],
      mid: [145, 45, 52],
      high: [195, 85, 90],
      peak: [235, 160, 160]
    }
  },
  {
    name: 'genteng-rocky',
    ramp: {
      shadow: [110, 25, 18],
      mid: [215, 55, 38],
      high: [240, 100, 75],
      peak: [250, 180, 160]
    }
  }
];

// Pristine base geometry files (clean grayscale from master)
const pristineBaseDir = path.join(__dirname, 'pristine_base');
if (!fs.existsSync(pristineBaseDir)) fs.mkdirSync(pristineBaseDir, { recursive: true });

async function colorizeBuffer(inputBuffer, width, height, ramp) {
  let minLum = 1.0, maxLum = 0.0;
  for (let i = 0; i < inputBuffer.length; i += 4) {
    if (inputBuffer[i + 3] > 60) {
      const lum = (0.299 * inputBuffer[i] + 0.587 * inputBuffer[i + 1] + 0.114 * inputBuffer[i + 2]) / 255;
      if (lum < minLum) minLum = lum;
      if (lum > maxLum) maxLum = lum;
    }
  }

  if (maxLum - minLum < 0.1) {
    minLum = 0.4; maxLum = 0.95;
  }

  const out = Buffer.alloc(inputBuffer.length);
  for (let i = 0; i < inputBuffer.length; i += 4) {
    const a = inputBuffer[i + 3];
    if (a < 15) {
      out[i] = 0; out[i + 1] = 0; out[i + 2] = 0; out[i + 3] = 0;
      continue;
    }

    const rawLum = (0.299 * inputBuffer[i] + 0.587 * inputBuffer[i + 1] + 0.114 * inputBuffer[i + 2]) / 255;
    const norm = Math.max(0, Math.min(1, (rawLum - minLum) / (maxLum - minLum)));
    const t = Math.pow(norm, 1.15);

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

  return sharp(out, { raw: { width, height, channels: 4 } });
}

async function saveFile(sharpInstance, baseName) {
  const pngBuf = await sharpInstance.png({ compressionLevel: 9 }).toBuffer();
  const webpBuf = await sharp(pngBuf).webp({ quality: 92 }).toBuffer();

  const outPng = path.join(targetDir, `${baseName}.png`);
  const outWebp = path.join(targetDir, `${baseName}.webp`);
  fs.writeFileSync(outPng, pngBuf);
  fs.writeFileSync(outWebp, webpBuf);

  if (fs.existsSync(outputDir)) {
    fs.writeFileSync(path.join(outputDir, `${baseName}.png`), pngBuf);
    fs.writeFileSync(path.join(outputDir, `${baseName}.webp`), webpBuf);
  }
  console.log(`Saved ${baseName} (PNG & WEBP)`);
}

async function run() {
  // 1. Pristine clean C2 base geometry (the gold standard from Gambar 2)
  const cleanC2File = path.join(targetDir, 'genteng-cakra-card-sambungan-clean.png');
  const cleanC2 = await sharp(cleanC2File).raw().toBuffer({ resolveWithObject: true });

  for (const cfg of configs) {
    console.log(`\nProcessing ${cfg.name}...`);

    // Card 1: Main sheet
    const c1File = path.join(targetDir, `${cfg.name}-card-tampungan-clean.png`);
    if (fs.existsSync(c1File)) {
      const c1Raw = await sharp(c1File).raw().toBuffer({ resolveWithObject: true });
      const c1Colorized = await colorizeBuffer(c1Raw.data, c1Raw.info.width, c1Raw.info.height, cfg.ramp);
      await saveFile(c1Colorized, `${cfg.name}-card-tampungan-clean`);
    }

    // Card 2: Joint overlap profile
    // Use the gold standard clean, even ("rata") base geometry for ALL genteng so every genteng has a perfectly level, smooth, beautiful wave matching Gambar 2!
    const c2Colorized = await colorizeBuffer(cleanC2.data, cleanC2.info.width, cleanC2.info.height, cfg.ramp);
    await saveFile(c2Colorized, `${cfg.name}-card-sambungan-clean`);

    // Card 3: Corner isometric sheet
    const c3File = path.join(targetDir, `${cfg.name}-card-dayaalir-clean.png`);
    if (fs.existsSync(c3File)) {
      const c3Raw = await sharp(c3File).raw().toBuffer({ resolveWithObject: true });
      const c3Colorized = await colorizeBuffer(c3Raw.data, c3Raw.info.width, c3Raw.info.height, cfg.ramp);
      await saveFile(c3Colorized, `${cfg.name}-card-dayaalir-clean`);
    }
  }

  console.log('\nAll genteng cards successfully generated: smooth, even ("rata"), and matching Gambar 2!');
}

run().catch(console.error);
