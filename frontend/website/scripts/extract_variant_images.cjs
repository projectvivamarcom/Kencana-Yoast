const sharp = require('sharp');

async function extractVariants() {
  const img = sharp('public/assets/pendukung/Group-48096970.png');
  const { width, height } = await img.metadata();
  
  // 1. Upright roll: minX: 126, maxX: 437, minY: 61, maxY: 460
  await img.clone()
    .extract({ left: 110, top: 50, width: 340, height: 410 })
    .trim({ threshold: 5 })
    .png({ quality: 95 })
    .toFile('public/assets/pendukung/insulasi_roll_upright_hd.png');
  console.log('Saved insulasi_roll_upright_hd.png');

  // 2. Horizontal roll: minX: 725, maxX: 1079, minY: 24, maxY: 197
  await img.clone()
    .extract({ left: 700, top: 15, width: 380, height: 200 })
    .trim({ threshold: 5 })
    .png({ quality: 95 })
    .toFile('public/assets/pendukung/insulasi_roll_horizontal_hd.png');
  console.log('Saved insulasi_roll_horizontal_hd.png');
}

extractVariants();
