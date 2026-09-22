const sharp = require('sharp');

async function findBBox() {
  const { data, info } = await sharp('public/assets/pendukung/baut_hub_card_hd.png')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 50; y < height - 50; y++) {
    for (let x = 50; x < width - 50; x++) {
      const idx = (y * width + x) * channels;
      const r = data[idx], g = data[idx+1], b = data[idx+2];
      // The screws are metallic / dark (< 230)
      if (r < 230 || g < 230 || b < 230) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  console.log({ minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY });
}
findBBox();
