const sharp = require('sharp');
const path = require('path');

async function findBoundingBoxes(fileName) {
  const imagePath = path.join(__dirname, 'raw_feature_images', fileName);
  const { data, info } = await sharp(imagePath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  function getBBox(minX, minY, maxX, maxY) {
    let bx0 = maxX, by0 = maxY, bx1 = minX, by1 = minY;
    let count = 0;
    for (let y = minY; y < maxY; y++) {
      for (let x = minX; x < maxX; x++) {
        const idx = (y * width + x) * 4;
        const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
        if (a > 20 && !(r > 250 && g > 250 && b > 250)) {
          count++;
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }
    }
    return { count, x: bx0, y: by0, width: Math.max(0, bx1 - bx0 + 1), height: Math.max(0, by1 - by0 + 1) };
  }

  console.log('\nImage:', fileName, `${width}x${height}`);
  console.log('Card 1:', getBBox(0, 0, Math.floor(width * 0.58), height));
  console.log('Card 2:', getBBox(Math.floor(width * 0.55), 0, width, Math.floor(height * 0.52)));
  console.log('Card 3:', getBBox(Math.floor(width * 0.55), Math.floor(height * 0.48), width, height));
}

async function run() {
  await findBoundingBoxes('nok-genteng.png');
  await findBoundingBoxes('turbin-ventilator.png');
  await findBoundingBoxes('nokbulat.png');
  await findBoundingBoxes('atap-lengkung.png');
  await findBoundingBoxes('nok-spc.png');
  await findBoundingBoxes('nok-atap-standart.png');
  await findBoundingBoxes('nokcropping.png');
}

run();
