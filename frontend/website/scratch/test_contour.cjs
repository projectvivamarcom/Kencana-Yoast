const sharp = require('sharp');

async function testContour() {
  const { data, info } = await sharp('public/assets/pendukung/baut_roofing_epdm_hd.png')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  // Let us check where the screw is located
  // The screw is roughly in x: [20, 270], y: [50, 185]
  console.log("width:", width, "height:", height);
}
testContour();
