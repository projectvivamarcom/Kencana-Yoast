const sharp = require('sharp');
const path = require('path');

async function analyze() {
  const img = sharp('public/assets/pendukung/baut_roofing_epdm_hd.png');
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  console.log('info:', info);
  // Sample corners:
  // Top-left (0,0)
  console.log('Top-left:', data[0], data[1], data[2]);
  // Top-right (299, 0)
  const trIdx = (0 * info.width + 299) * info.channels;
  console.log('Top-right:', data[trIdx], data[trIdx+1], data[trIdx+2]);
  // Bottom-left (0, 249)
  const blIdx = (249 * info.width + 0) * info.channels;
  console.log('Bottom-left:', data[blIdx], data[blIdx+1], data[blIdx+2]);
  // Bottom-right (299, 249)
  const brIdx = (249 * info.width + 299) * info.channels;
  console.log('Bottom-right:', data[brIdx], data[brIdx+1], data[brIdx+2]);
}
analyze();
