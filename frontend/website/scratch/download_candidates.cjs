const fs = require('fs');
const path = require('path');

const candidates = [
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/10/gambar-nok-cropping.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096751-2-1-1-scaled.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096751-1-1-scaled.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096751-2-1-scaled.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096752-scaled.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/turbin-ventilator.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096751-1-scaled.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096745_page-0001-scaled.jpg'
];

async function run() {
  const dir = path.join(__dirname, 'candidates');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  for (const u of candidates) {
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
