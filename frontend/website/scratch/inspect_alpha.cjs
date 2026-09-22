const sharp = require('sharp');

async function inspectAlpha() {
  const { data, info } = await sharp('public/assets/pendukung/baut_sds_hex_hd.png')
    .raw()
    .toBuffer({ resolveWithObject: true });
  let count0 = 0, count255 = 0, countMid = 0;
  for (let i = 0; i < info.width * info.height; i++) {
    const a = data[i * 4 + 3];
    if (a === 0) count0++;
    else if (a === 255) count255++;
    else countMid++;
  }
  console.log({ total: info.width * info.height, count0, count255, countMid });
}
inspectAlpha();
