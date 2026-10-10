const fs = require('fs');
const path = require('path');

const urls = [
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Mask-group-1-7.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Mask-group-2-5.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Mask-group-4-3.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Mask-group-5-1.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Mask-group-1-8.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Mask-group-7.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Mask-group-1-5.png'
];

async function run() {
  const dir = path.join(__dirname, 'mask_groups');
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
