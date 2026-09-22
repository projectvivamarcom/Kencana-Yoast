const sharp = require('sharp');
const path = require('path');

async function createShowcase() {
  const canvasWidth = 1400;
  const canvasHeight = 400;

  // 1. Left: baut_sds_hex_hd.png (resize to height ~300)
  const leftImg = await sharp('public/assets/pendukung/baut_sds_hex_hd.png')
    .resize({ height: 280, fit: 'inside' })
    .toBuffer();
  const leftMeta = await sharp(leftImg).metadata();

  // 2. Center: baut_waferhead_hd.png (resize to height ~260)
  const centerImg = await sharp('public/assets/pendukung/baut_waferhead_hd.png')
    .resize({ height: 260, fit: 'inside' })
    .toBuffer();
  const centerMeta = await sharp(centerImg).metadata();

  // 3. Right: scratch/extracted_hex_pair.png (resize to height ~260)
  const rightImg = await sharp('scratch/extracted_hex_pair.png')
    .resize({ height: 260, fit: 'inside' })
    .toBuffer();
  const rightMeta = await sharp(rightImg).metadata();

  // Calculate positions for balanced spacing
  // Total 3 items:
  // Item 1: x around 120
  // Item 2: x around 600
  // Item 3: x around 1000
  const leftX = Math.round(200 - leftMeta.width / 2);
  const leftY = Math.round((canvasHeight - leftMeta.height) / 2);

  const centerX = Math.round(canvasWidth / 2 - centerMeta.width / 2);
  const centerY = Math.round((canvasHeight - centerMeta.height) / 2);

  const rightX = Math.round(1100 - rightMeta.width / 2);
  const rightY = Math.round((canvasHeight - rightMeta.height) / 2);

  // Create transparent base canvas
  await sharp({
    create: {
      width: canvasWidth,
      height: canvasHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
  .composite([
    { input: leftImg, top: leftY, left: Math.max(0, leftX) },
    { input: centerImg, top: centerY, left: centerX },
    { input: rightImg, top: rightY, left: rightX }
  ])
  .png()
  .toFile('public/assets/pendukung/baut_showcase_hd_clean.png');

  console.log('Successfully created public/assets/pendukung/baut_showcase_hd_clean.png');
}
createShowcase();
