const sharp = require('sharp');

async function test() {
  const img = sharp('scratch/highres_fixing_snap.png');
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;

  // Let's inspect the edge pixels of the clip at minX: 486, maxX: 856, minY: 350, maxY: 783
  // Check the brightest pixels inside the object
  let histogram = {};
  for (let y = 350; y <= 783; y++) {
    for (let x = 486; x <= 856; x++) {
      const idx = (y * w + x) * info.channels;
      const r = data[idx], g = data[idx+1], b = data[idx+2];
      const maxC = Math.max(r, g, b);
      if (maxC > 230) {
        histogram[maxC] = (histogram[maxC] || 0) + 1;
      }
    }
  }
  console.log('Pixels with max channel > 230 in bbox:', histogram);
}
test();
