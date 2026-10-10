const fs = require('fs');
const path = require('path');

const urls = [
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/Nok-Lengkung.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/Nok-Standar-Segitiga.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/Turbin-Ventilator.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/6-Nok-lengkung.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/5-Nok-bulat.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/3-nok-cropping.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/06/Nok-spcc.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/06/nok-standar.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/06/turbin-ventilator.webp'
];

async function run() {
  const dir = path.join(__dirname, 'webp_check');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  for (const u of urls) {
    const fn = path.basename(u);
    const dest = path.join(dir, fn);
    try {
      const res = await fetch(u);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(dest, buf);
      console.log(`Saved ${fn} (${buf.length} bytes)`);
    } catch (e) {
      console.log(`Error ${fn}: ${e.message}`);
    }
  }
}

run();
