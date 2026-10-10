const sharp = require('sharp');
const path = require('path');

async function cleanStudioCropping() {
  const src = path.join(__dirname, 'candidates/gambar-nok-cropping.jpg');
  const { data, info } = await sharp(src)
    .extract({ left: 370, top: 180, width: 700, height: 240 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  
  const { width, height } = info;
  const out = Buffer.from(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      
      // Top background removal
      if (x <= 170) {
        const lineY = 15 + (125 * (170 - x) / 170);
        if (y < lineY) { out[idx+3] = 0; continue; }
      } else {
        const topY = 15 + (10 * (x - 170) / (width - 170));
        if (y < topY) { out[idx+3] = 0; continue; }
      }

      // Bottom background / shadow removal:
      // Left ear (x: 0 to 95): bottom is at y=135
      if (x < 95 && y > 135) { out[idx+3] = 0; continue; }
      // Arch cavity shadow: x between 95 and 260, bottom edge is at y=160
      if (x >= 95 && x < 260 && y > 165) { out[idx+3] = 0; continue; }
      // Diagonal down to first tooth: from (260, 120) to (430, 185)
      if (x >= 260 && x < 420) {
        const botY = 125 + (60 * (x - 260) / 160);
        if (y > botY) { out[idx+3] = 0; continue; }
      }
      // Tooth 1 (x: 420 to 525): bottom is at y=225
      if (x >= 420 && x < 525 && y > 225) { out[idx+3] = 0; continue; }
      // Gap 1 (x: 525 to 595): bottom is at y=170
      if (x >= 525 && x < 595 && y > 175) { out[idx+3] = 0; continue; }
      // Tooth 2 (x: 595 to 700): bottom is at y=205
      if (x >= 595 && y > 205) { out[idx+3] = 0; continue; }

      // Also soft-feather right border
      if (x > width - 40) {
        out[idx+3] = Math.round(out[idx+3] * (width - x) / 40);
      }
    }
  }

  await sharp(out, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(__dirname, 'clean_cropping_card2.png'));
  console.log('Saved refined clean_cropping_card2.png');
}

cleanStudioCropping();
