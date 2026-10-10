const sharp = require('sharp');
const path = require('path');

async function testFeatheredCrop(srcFile, outFile, crop, featherLeft = 50, featherTop = 30) {
  const cropped = await sharp(srcFile).extract(crop).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = cropped;
  const { width, height } = info;

  // Let's create an output buffer where background (or outer edges) fade to transparent
  // Also for pixels with r > 240, g > 240, b > 240 near the top/right:
  const out = Buffer.from(data);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = out[idx], g = out[idx+1], b = out[idx+2];
      
      // Compute distance to left border
      let alphaFactor = 1.0;
      if (x < featherLeft) {
        alphaFactor = Math.min(alphaFactor, x / featherLeft);
      }
      if (y < featherTop) {
        alphaFactor = Math.min(alphaFactor, y / featherTop);
      }
      if (y > height - 40) {
        alphaFactor = Math.min(alphaFactor, (height - y) / 40);
      }
      
      out[idx + 3] = Math.round(255 * alphaFactor);
    }
  }

  await sharp(out, { raw: { width, height, channels: 4 } }).png().toFile(outFile);
  console.log(`Saved ${outFile}`);
}

async function run() {
  await testFeatheredCrop(
    path.join(__dirname, 'candidates/gambar-nok-cropping.jpg'),
    path.join(__dirname, 'test_crop_cropping.png'),
    { left: 370, top: 180, width: 700, height: 240 },
    80,
    30
  );
  await testFeatheredCrop(
    path.join(__dirname, 'candidates/Group-48096751-2-1-1-scaled.jpg'),
    path.join(__dirname, 'test_crop_standart.png'),
    { left: 440, top: 200, width: 630, height: 240 },
    80,
    30
  );
}

run();
