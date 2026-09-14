import sharp from 'sharp';

async function cleanCard(input, output, textYStart, textYEnd) {
  const meta = await sharp(input).metadata();
  const width = meta.width;
  const height = meta.height;
  
  // Create an overlay SVG rectangle with fill rgb(246, 246, 246) over the text area
  const svgOverlay = Buffer.from(`
    <svg width="${width}" height="${height}">
      <rect x="50" y="${textYStart}" width="${width - 100}" height="${textYEnd - textYStart}" fill="#F6F6F6" />
    </svg>
  `);

  await sharp(input)
    .composite([{ input: svgOverlay, blend: 'over' }])
    .webp({ quality: 92 })
    .toFile(output);
  
  console.log(`Cleaned ${output}`);
}

async function run() {
  await cleanCard('public/assets/pendukung/Talang-System.webp', 'public/assets/pendukung/talang_hub_card.webp', 150, 320);
  await cleanCard('public/assets/pendukung/Group-48096722.png', 'public/assets/pendukung/baut_hub_card.webp', 150, 320);
  await cleanCard('public/assets/pendukung/Bubble-Insulation.webp', 'public/assets/pendukung/insulasi_hub_card.webp', 150, 320);
}

run();

