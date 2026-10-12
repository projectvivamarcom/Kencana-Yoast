const sharp = require('sharp');

async function testMask() {
  const w = 1080, h = 611;
  const svgMask = Buffer.from(
    '<svg width="' + w + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg">' +
    '  <polygon points="486,310 585,235 1080,212 1080,355 738,427 732,366 595,250 540,339 486,345" fill="white" />' +
    '</svg>'
  );
  
  const maskPng = await sharp(svgMask).resize(w, h).png().toBuffer();
  const m1 = await sharp('scratch/candidates/Group-48096751-2-1-1-scaled.jpg').metadata();
  const m2 = await sharp(maskPng).metadata();
  console.log('img:', m1.width, m1.height, 'mask:', m2.width, m2.height);

  const crop = { left: 470, top: 200, width: 610, height: 240 };
  const maskCropped = await sharp(svgMask).resize(w, h).extract(crop).png().toBuffer();
  
  const result = await sharp('scratch/candidates/Group-48096751-2-1-1-scaled.jpg')
    .extract(crop)
    .ensureAlpha()
    .composite([{ input: maskCropped, blend: 'dest-in' }])
    .trim()
    .png()
    .toFile('scratch/test_masked_standart_c2.png');
  console.log('Saved test_masked_standart_c2.png');
}

testMask();
