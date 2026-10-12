const sharp = require('sharp');
const path = require('path');

async function cleanStandartCard2() {
  const src = path.join(__dirname, 'candidates/Group-48096751-2-1-1-scaled.jpg');
  // Crop around product: { left: 440, top: 200, width: 630, height: 240 }
  const { data, info } = await sharp(src)
    .extract({ left: 440, top: 200, width: 630, height: 240 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  
  const { width, height } = info;
  const out = Buffer.from(data);

  // In this crop:
  // Apex is at x = 115, y = 30.
  // Back left slope: from (115, 30) down to (25, 140).
  // Front slope: from (115, 30) down to (185, 170).
  // Flange edge goes from (185, 170) down to (200, 225).
  // Bottom horizontal edge: from (200, 225) to (width, 140).
  // Top horizontal ridge: from (115, 30) to (width, 35).
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = out[idx], g = out[idx+1], b = out[idx+2];

      // Top background removal
      if (x <= 115) {
        const lineY = 30 + (110 * (115 - x) / 90);
        if (y < lineY) { out[idx+3] = 0; continue; }
      } else {
        const topY = 30 + (5 * (x - 115) / (width - 115));
        if (y < topY) { out[idx+3] = 0; continue; }
      }

      // Bottom / left background removal
      if (x < 115 && y > 150) { out[idx+3] = 0; continue; }
      if (x < 185 && y > 175) { out[idx+3] = 0; continue; }
      if (x >= 185) {
        const botY = 225 - (85 * (x - 185) / (width - 185));
        if (y > botY) { out[idx+3] = 0; continue; }
      }

      // Soft feather right edge
      if (x > width - 30) {
        out[idx+3] = Math.round(out[idx+3] * (width - x) / 30);
      }
    }
  }

  await sharp(out, { raw: { width, height, channels: 4 } })
    .trim()
    .png()
    .toFile(path.join(__dirname, 'clean_standart_card2.png'));
  console.log('Saved clean_standart_card2.png');
}

cleanStandartCard2();
