const sharp = require('sharp');

async function cropEpdm() {
  await sharp('public/assets/pendukung/Group-48096834.jpg')
    .extract({ left: 260, top: 380, width: 360, height: 280 })
    .png()
    .toFile('public/assets/pendukung/baut_roofing_epdm_hd.png');
  console.log('Saved baut_roofing_epdm_hd.png');
}
cropEpdm();
