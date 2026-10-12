const sharp = require('sharp');
const path = require('path');

async function cleanCard2() {
  const { data, info } = await sharp(path.join(__dirname, 'clean_cropping_card2.png'))
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const out = Buffer.from(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = out[idx], g = out[idx+1], b = out[idx+2], a = out[idx+3];
      if (a === 0) continue;

      // The top-left corner background gray area:
      // x < 180, and the color is smooth gray (r between 160 and 230)
      // The metal itself on the apex is brighter, or has contrast.
      // Notice: x < 120 and y < 80 is definitely background!
      if (x < 120 && y < 80) {
        out[idx+3] = 0;
        continue;
      }
      // Shadow under the left wing:
      if (x < 160 && y > 120) {
        out[idx+3] = 0;
        continue;
      }
      // Shadow under the right tooth:
      if (x > 500 && y > 180) {
        // if dark gray (r < 180):
        if (r < 185) {
          out[idx+3] = 0;
          continue;
        }
      }
      if (x < 300 && y > 140 && r < 180) {
        out[idx+3] = 0;
        continue;
      }
      // The top-left background wedge between (120, 0) and (180, 20):
      if (x < 180 && y < 30 && r < 235) {
        out[idx+3] = 0;
        continue;
      }
    }
  }

  await sharp(out, { raw: { width, height, channels: 4 } })
    .trim()
    .png()
    .toFile(path.join(__dirname, 'clean_cropping_card2_v2.png'));
  console.log('Saved clean_cropping_card2_v2.png');
}

cleanCard2();
