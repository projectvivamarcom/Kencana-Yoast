const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const baseDir = path.resolve(__dirname, '..');
const targetDir = path.join(baseDir, 'public/assets/roofing-walling/atap');
const outputDir = path.join(baseDir, '.output/public/assets/roofing-walling/atap');

if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
if (fs.existsSync(path.join(baseDir, '.output')) && !fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const card1Src = path.join(baseDir, 'public/assets/roofing-walling/aksesoris/atap-lengkung-showcase-card2.png');
const card2Src = path.join(baseDir, 'public/assets/roofing-walling/aksesoris/atap-lengkung-showcase-card3.png');

async function processCard1() {
  console.log('Processing Card 1 (Desain lebih fleksibel)...');
  const meta = await sharp(card1Src).metadata();
  const width = Math.round(meta.width * 1.5);
  const height = Math.round(meta.height * 1.5);

  const pngBuf = await sharp(card1Src)
    .resize(width, height, { kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 9, palette: false })
    .toBuffer();

  const webpBuf = await sharp(pngBuf)
    .webp({ lossless: true, quality: 100 })
    .toBuffer();

  const baseName = 'atap-lengkung-showcase-card1';
  fs.writeFileSync(path.join(targetDir, `${baseName}.png`), pngBuf);
  fs.writeFileSync(path.join(targetDir, `${baseName}.webp`), webpBuf);

  if (fs.existsSync(outputDir)) {
    fs.writeFileSync(path.join(outputDir, `${baseName}.png`), pngBuf);
    fs.writeFileSync(path.join(outputDir, `${baseName}.webp`), webpBuf);
  }
  console.log(`Saved ${baseName} (${width}x${height})`);
}

async function processCard2() {
  console.log('Processing Card 2 (Perlindungan dari tampias hujan)...');
  const meta = await sharp(card2Src).metadata();
  
  // Crop bottom 6px to remove the flat white line border artifact
  const cropped = await sharp(card2Src)
    .extract({
      left: 0,
      top: 0,
      width: meta.width,
      height: meta.height - 6
    })
    .toBuffer();

  const croppedMeta = await sharp(cropped).metadata();
  const width = Math.round(croppedMeta.width * 1.5);
  const height = Math.round(croppedMeta.height * 1.5);

  const pngBuf = await sharp(cropped)
    .resize(width, height, { kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 9, palette: false })
    .toBuffer();

  const webpBuf = await sharp(pngBuf)
    .webp({ lossless: true, quality: 100 })
    .toBuffer();

  const baseName = 'atap-lengkung-showcase-card2';
  fs.writeFileSync(path.join(targetDir, `${baseName}.png`), pngBuf);
  fs.writeFileSync(path.join(targetDir, `${baseName}.webp`), webpBuf);

  if (fs.existsSync(outputDir)) {
    fs.writeFileSync(path.join(outputDir, `${baseName}.png`), pngBuf);
    fs.writeFileSync(path.join(outputDir, `${baseName}.webp`), webpBuf);
  }
  console.log(`Saved ${baseName} (${width}x${height})`);
}

async function run() {
  await processCard1();
  await processCard2();
  console.log('Successfully generated clean Atap Lengkung showcase assets!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
