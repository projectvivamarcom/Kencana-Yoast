const sharp = require('sharp');

async function checkCard() {
  const { data, info } = await sharp('public/assets/pendukung/baut_hub_card_hd.png')
    .raw()
    .toBuffer({ resolveWithObject: true });
  console.log('info:', info);
  console.log('Top-left (0,0):', data[0], data[1], data[2]);
}
checkCard();
