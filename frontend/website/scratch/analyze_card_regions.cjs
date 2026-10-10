const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const files = [
  'nokcropping.png',
  'nok-genteng.png',
  'nokbulat.png',
  'nok-atap-standart.png',
  'atap-lengkung.png',
  'nok-spc.png',
  'turbin-ventilator.png'
];

async function run() {
  for (const f of files) {
    const filePath = path.join(__dirname, 'raw_feature_images', f);
    const { data, info } = await sharp(filePath).raw().toBuffer({ resolveWithObject: true });
    const { width, height } = info;
    
    // Check Left (Card 1: x: 0 to width*0.6)
    // Check Right-Top (Card 2: x: width*0.6 to width, y: 0 to height*0.5)
    // Check Right-Bottom (Card 3: x: width*0.6 to width, y: height*0.5 to height)
    
    function countActive(x1, y1, x2, y2) {
      let nonWhiteNonTrans = 0;
      let minR = 255, maxR = 0;
      for (let y = y1; y < y2; y++) {
        for (let x = x1; x < x2; x++) {
          const idx = (y * width + x) * 4;
          const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
          if (a > 20 && !(r >= 252 && g >= 252 && b >= 252)) {
            nonWhiteNonTrans++;
          }
          if (a > 20) {
            minR = Math.min(minR, r);
            maxR = Math.max(maxR, r);
          }
        }
      }
      return { nonWhiteNonTrans, minR, maxR };
    }

    const c1 = countActive(0, 0, Math.floor(width * 0.58), height);
    const c2 = countActive(Math.floor(width * 0.58), 0, width, Math.floor(height * 0.48));
    const c3 = countActive(Math.floor(width * 0.58), Math.floor(height * 0.48), width, height);

    console.log(`=== ${f} (${width}x${height}) ===`);
    console.log(`  Card 1 (Left): non-white=${c1.nonWhiteNonTrans}, minR=${c1.minR}, maxR=${c1.maxR}`);
    console.log(`  Card 2 (Right-Top): non-white=${c2.nonWhiteNonTrans}, minR=${c2.minR}, maxR=${c2.maxR}`);
    console.log(`  Card 3 (Right-Bottom): non-white=${c3.nonWhiteNonTrans}, minR=${c3.minR}, maxR=${c3.maxR}`);
  }
}

run();
