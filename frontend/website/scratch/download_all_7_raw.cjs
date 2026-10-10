const fs = require('fs');
const path = require('path');

const list = [
  { name: 'nokcropping', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096957-1.png' },
  { name: 'nok-genteng', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/nokkk.png' },
  { name: 'nokbulat', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096955.png' },
  { name: 'nok-atap-standart', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096960-1.png' },
  { name: 'atap-lengkung', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096959.png' },
  { name: 'nok-spc', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096956.png' },
  { name: 'turbin-ventilator', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096961-1.png' }
];

async function run() {
  const dir = path.join(__dirname, 'raw_feature_images');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  for (const item of list) {
    const ext = path.extname(item.url);
    const dest = path.join(dir, `${item.name}${ext}`);
    console.log(`Downloading ${item.name} from ${item.url}...`);
    try {
      const res = await fetch(item.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(dest, buf);
      console.log(`  Saved ${item.name}${ext} (${buf.length} bytes)`);
    } catch (e) {
      console.error(`  Error downloading ${item.name}: ${e.message}`);
    }
  }
}

run();
