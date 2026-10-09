const sharp = require('sharp');

async function main() {
  const meta = await sharp('public/assets/roofing-walling/atap/ecosnap-fixing-snap-clean.png').metadata();
  console.log('fixing snap clean:', meta);

  const meta2 = await sharp('assets/img/ecosnap/ecosnap v2@2x 1.png').metadata();
  console.log('ecosnap v2:', meta2);

  const meta3 = await sharp('assets/img/ecosnap/ecosnap v4@2x 1.png').metadata();
  console.log('ecosnap v4:', meta3);
}
main();
