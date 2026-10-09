const sharp = require('sharp');
const fs = require('fs');

async function main() {
  const c = fs.readFileSync('scratch/roofing_atap/ecosnap.html', 'utf8');
  const m = c.match(/https?:\/\/[^\s"'>]+\.(?:png|jpg|webp)/gi);
  console.log('URLs in ecosnap.html:', [...new Set(m)]);
}
main();
