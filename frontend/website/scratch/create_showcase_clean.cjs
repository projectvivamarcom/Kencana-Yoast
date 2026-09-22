const sharp = require('sharp');
const path = require('path');

async function createCleanShowcase() {
  const canvasWidth = 1400;
  const canvasHeight = 420;

  // 1. Left: scratch/test_cutout_sds.png (resize to height ~300)
  const leftImg = await sharp('scratch/test_cutout_sds.png')
    .resize({ height: 300, fit: 'inside' })
    .toBuffer();
  const leftMeta = await sharp(leftImg).metadata();

  // 2. Center: public/assets/pendukung/baut_waferhead_hd.png (resize to height ~280)
  const centerImg = await sharp('public/assets/pendukung/baut_waferhead_hd.png')
    .resize({ height: 280, fit: 'inside' })
    .toBuffer();
  const centerMeta = await sharp(centerImg).metadata();

  // 3. Right: scratch/extracted_hex_pair.png (resize to height ~280)
  const rightImg = await sharp('scratch/extracted_hex_pair.png')
    .resize({ height: 280, fit: 'inside' })
    .toBuffer();
  const rightMeta = await sharp(rightImg).metadata();

  // Balanced positions
  const leftX = Math.round(230 - leftMeta.width / 2);
  const leftY = Math.round((canvasHeight - leftMeta.height) / 2);

  const centerX = Math.round(canvasWidth / 2 - centerMeta.width / 2);
  const centerY = Math.round((canvasHeight - centerMeta.height) / 2);

  const rightX = Math.round(1120 - rightMeta.width / 2);
  const rightY = Math.round((canvasHeight - rightMeta.height) / 2);

  // Base transparent canvas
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

  // Also copy test_cutout_sds.png to public/assets/pendukung/baut_sds_hex_hd.png
  await sharp('scratch/test_cutout_sds.png')
    .png()
    .toFile('public/assets/pendukung/baut_sds_hex_hd.png');

  console.log('Successfully regenerated baut_showcase_hd_clean.png and baut_sds_hex_hd.png');
}
createCleanShowcase();
