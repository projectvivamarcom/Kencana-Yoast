const sharp = require('sharp');

async function inspectEcosnap() {
  const meta = await sharp('public/assets/img/detil-produk-ecosnap.webp').metadata();
  console.log('Ecosnap metadata:', meta);
}
inspectEcosnap();

