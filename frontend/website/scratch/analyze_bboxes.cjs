const fs = require('fs');
const sharp = require('sharp');

async function analyze(filePath, name) {
  const { data, info } = await sharp(filePath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  
  // Find bounding box where pixel is not white (r<245 or g<245 or b<245) and a>20
  const isFg = (x, y) => {
    const idx = (y * width + x) * 4;
    const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
    return a > 20 && (r < 245 || g < 245 || b < 245);
  };

  // Find Card 1: x from 0 to 1000
  let c1MinX = width, c1MaxX = 0, c1MinY = height, c1MaxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < 1000; x++) {
      if (isFg(x, y)) {
        if (x < c1MinX) c1MinX = x;
        if (x > c1MaxX) c1MaxX = x;
        if (y < c1MinY) c1MinY = y;
        if (y > c1MaxY) c1MaxY = y;
      }
    }
  }

  // Find Card 2: x from 1000 to width, y from 0 to 380
  let c2MinX = width, c2MaxX = 0, c2MinY = height, c2MaxY = 0;
  for (let y = 0; y < 380; y++) {
    for (let x = 1000; x < width; x++) {
      if (isFg(x, y)) {
        if (x < c2MinX) c2MinX = x;
        if (x > c2MaxX) c2MaxX = x;
        if (y < c2MinY) c2MinY = y;
        if (y > c2MaxY) c2MaxY = y;
      }
    }
  }

  // Find Card 3: x from 1000 to width, y from 380 to height
  let c3MinX = width, c3MaxX = 0, c3MinY = height, c3MaxY = 0;
  for (let y = 380; y < height; y++) {
    for (let x = 1000; x < width; x++) {
      if (isFg(x, y)) {
        if (x < c3MinX) c3MinX = x;
        if (x > c3MaxX) c3MaxX = x;
        if (y < c3MinY) c3MinY = y;
        if (y > c3MaxY) c3MaxY = y;
      }
    }
  }

  console.log(`=== ${name} ===`);
  console.log(`Card 1 (Left): x=[${c1MinX}, ${c1MaxX}] (w=${c1MaxX - c1MinX}), y=[${c1MinY}, ${c1MaxY}] (h=${c1MaxY - c1MinY})`);
  console.log(`Card 2 (Top-Right): x=[${c2MinX}, ${c2MaxX}] (w=${c2MaxX - c2MinX}), y=[${c2MinY}, ${c2MaxY}] (h=${c2MaxY - c2MinY})`);
  console.log(`Card 3 (Bottom-Right): x=[${c3MinX}, ${c3MaxX}] (w=${c3MaxX - c3MinX}), y=[${c3MinY}, ${c3MaxY}] (h=${c3MaxY - c3MinY})`);
}

async function run() {
  for (const name of ['cakra', 'klasik', 'tora-tora']) {
    const p = `public/assets/img/detil-produk-genteng-${name}.webp`;
    await analyze(p, name);
  }
}

run();

