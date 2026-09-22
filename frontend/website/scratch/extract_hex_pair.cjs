const sharp = require('sharp');

async function extractScrews() {
  const left = 145, top = 270, width = 195, height = 150;
  const { data, info } = await sharp('public/assets/pendukung/baut_hub_card_hd.png')
    .extract({ left, top, width, height })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { channels } = info;
  // Make white/near-white transparent
  for (let i = 0; i < width * height; i++) {
    const idx = i * channels;
    const r = data[idx], g = data[idx+1], b = data[idx+2];
    if (r > 245 && g > 245 && b > 245) {
      data[idx + 3] = 0;
    } else if (r > 230 && g > 230 && b > 230) {
      // smooth alpha feathering
      const diff = Math.max(r, g, b) - 230;
      data[idx + 3] = Math.max(0, 255 - Math.round((diff / 15) * 255));
    }
  }

  await sharp(data, { raw: { width, height, channels } })
    .png()
    .toFile('scratch/extracted_hex_pair.png');

  console.log('Saved scratch/extracted_hex_pair.png');
}
extractScrews();
