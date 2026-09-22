const sharp = require('sharp');

async function cleanEpdm() {
  const { data, info } = await sharp('public/assets/pendukung/baut_roofing_epdm_hd.png')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  // Let's create an alpha mask
  // The two screws are roughly inside:
  // screw 1 (left): center around (70, 100), radius ~50
  // screw 2 (right): center around (195, 125), radius ~60
  // and the connecting shank: x in [80, 150], y in [100, 150]

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const r = data[idx], g = data[idx+1], b = data[idx+2];

      // Navy wall in top-right
      const isWall = (b > r + 15 && b > g + 10) || (y < 80 && x > 180 && b > 70);

      // Distance from screw 1 (left head): cx=75, cy=105
      const d1 = Math.hypot(x - 72, y - 105);
      // Distance from screw 2 (right head): cx=195, cy=125
      const d2 = Math.hypot(x - 195, y - 125);
      // Shank between them: line segment from (72, 105) to (195, 125)
      // Distance to segment:
      const px = 195 - 72, py = 125 - 105;
      const lenSq = px * px + py * py;
      const u = Math.max(0, Math.min(1, ((x - 72) * px + (y - 105) * py) / lenSq));
      const projX = 72 + u * px;
      const projY = 105 + u * py;
      const dSeg = Math.hypot(x - projX, y - projY);

      const isNearScrew = (d1 < 58) || (d2 < 68) || (dSeg < 40);

      if (isWall || !isNearScrew) {
        data[idx + 3] = 0; // completely transparent
      } else {
        // Near screw:
        // If it's the table surface (smooth grey with low contrast and not dark shadow):
        const diff = Math.max(r, g, b) - Math.min(r, g, b);
        const brightness = (r + g + b) / 3;

        // The screws have metallic highlights or very dark edges/rubber
        // Table surface is around brightness 120-160 with diff < 8
        if (diff < 8 && brightness > 120 && brightness < 170) {
          // Check distance to center of screw
          const minD = Math.min(d1 - 45, d2 - 55, dSeg - 28);
          if (minD > 0) {
            // fade out
            data[idx + 3] = Math.max(0, 255 - Math.round(minD * 25));
          }
        }
      }
    }
  }

  await sharp(data, { raw: { width, height, channels } })
    .png()
    .toFile('scratch/test_clean_epdm.png');

  console.log('Saved scratch/test_clean_epdm.png');
}
cleanEpdm();
