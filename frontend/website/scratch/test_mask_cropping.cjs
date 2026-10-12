const sharp = require('sharp');

async function testCroppingMask() {
  const w = 1080, h = 611;
  const svgMask = Buffer.from(
    '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg">' +
    '  <polygon points="' +
    '    405,330 478,318 485,295 550,244 1080,210 1080,358 975,370 925,340 900,350 875,395 800,398 775,365 675,331 600,312 575,316 525,303 500,312 475,328 405,338' +
    '  " fill="white" />' +
    '</svg>'
  );

  const crop = { left: 400, top: 200, width: 680, height: 220 };
  const maskCropped = await sharp(svgMask).resize(w, h).extract(crop).png().toBuffer();

  const result = await sharp('scratch/candidates/gambar-nok-cropping.jpg')
    .extract(crop)
    .ensureAlpha()
    .composite([{ input: maskCropped, blend: 'dest-in' }])
    .trim()
    .png()
    .toFile('scratch/test_masked_cropping_c2.png');
  console.log('Saved test_masked_cropping_c2.png');
}

testCroppingMask();
