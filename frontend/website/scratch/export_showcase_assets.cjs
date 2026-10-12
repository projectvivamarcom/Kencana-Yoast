const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '../public/assets/roofing-walling/aksesoris');
const outputDir = path.join(__dirname, '../.output/public/assets/roofing-walling/aksesoris');

if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

const assets = [
  // 1. Nok Cropping
  { name: 'nok-cropping-showcase-card1', src: path.join(__dirname, 'all_21_cards/nok-cropping-c1.png') },
  { name: 'nok-cropping-showcase-card2', src: path.join(__dirname, 'test_masked_cropping_c2.png') },
  { name: 'nok-cropping-showcase-card3', src: path.join(__dirname, 'test_adj_nokcropping_c3.png') },

  // 2. Nok Genteng
  { name: 'nok-genteng-showcase-card1', src: path.join(__dirname, 'all_21_cards/nok-genteng-c1.png') },
  { name: 'nok-genteng-showcase-card2', src: path.join(__dirname, 'all_21_cards/nok-genteng-c2.png') },
  { name: 'nok-genteng-showcase-card3', src: path.join(__dirname, 'all_21_cards/nok-genteng-c3.png') },

  // 3. Nok Bulat
  { name: 'nok-bulat-showcase-card1', src: path.join(__dirname, 'test_adj_nokbulat_c1.png') },
  { name: 'nok-bulat-showcase-card2', src: path.join(__dirname, 'all_21_cards/nok-bulat-c2.png') },
  { name: 'nok-bulat-showcase-card3', src: path.join(__dirname, 'all_21_cards/nok-bulat-c3.png') },

  // 4. Nok Atap Standart
  { name: 'nok-standart-showcase-card1', src: path.join(__dirname, 'all_21_cards/nok-standart-c1.png') },
  { name: 'nok-standart-showcase-card2', src: path.join(__dirname, 'test_masked_standart_c2.png') },
  { name: 'nok-standart-showcase-card3', src: path.join(__dirname, 'test_adj_nokstandart_c3.png') },

  // 5. Atap Lengkung
  { name: 'atap-lengkung-showcase-card1', src: path.join(__dirname, 'test_adj_ataplengkung_c1.png') },
  { name: 'atap-lengkung-showcase-card2', src: path.join(__dirname, 'all_21_cards/atap-lengkung-c2.png') },
  { name: 'atap-lengkung-showcase-card3', src: path.join(__dirname, 'all_21_cards/atap-lengkung-c3.png') },

  // 6. Nok SPC
  { name: 'nok-spc-showcase-card1', src: path.join(__dirname, 'test_adj_nokspc_c1.png') },
  { name: 'nok-spc-showcase-card2', src: path.join(__dirname, 'all_21_cards/nok-spc-c2.png') },
  { name: 'nok-spc-showcase-card3', src: path.join(__dirname, 'all_21_cards/nok-spc-c3.png') },

  // 7. Turbin Ventilator
  { name: 'turbin-ventilator-showcase-card1', src: path.join(__dirname, 'all_21_cards/turbin-ventilator-c1.png') },
  { name: 'turbin-ventilator-showcase-card2', src: path.join(__dirname, 'all_21_cards/turbin-ventilator-c2.png') },
  { name: 'turbin-ventilator-showcase-card3', src: path.join(__dirname, 'test_clean_turbin_c3_inpainted.png') },
];

async function exportAll() {
  console.log(`Starting export of ${assets.length} showcase assets...`);

  for (const item of assets) {
    if (!fs.existsSync(item.src)) {
      console.error(`ERROR: Source missing: ${item.src}`);
      continue;
    }

    const img = sharp(item.src).trim();
    const pngBuffer = await img.png().toBuffer();
    const webpBuffer = await sharp(pngBuffer).webp({ quality: 90 }).toBuffer();

    // Paths
    const publicPng = path.join(publicDir, `${item.name}.png`);
    const publicWebp = path.join(publicDir, `${item.name}.webp`);
    const outputPng = path.join(outputDir, `${item.name}.png`);
    const outputWebp = path.join(outputDir, `${item.name}.webp`);

    fs.writeFileSync(publicPng, pngBuffer);
    fs.writeFileSync(publicWebp, webpBuffer);
    if (fs.existsSync(outputDir)) {
      fs.writeFileSync(outputPng, pngBuffer);
      fs.writeFileSync(outputWebp, webpBuffer);
    }

    const meta = await sharp(pngBuffer).metadata();
    console.log(`Exported: ${item.name} (${meta.width}x${meta.height}, PNG: ${Math.round(pngBuffer.length / 1024)}KB, WebP: ${Math.round(webpBuffer.length / 1024)}KB)`);
  }

  console.log('All showcase assets exported successfully.');
}

exportAll().catch(err => {
  console.error('Export failed:', err);
  process.exit(1);
});
