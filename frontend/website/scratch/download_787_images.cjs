const fs = require('fs');
const path = require('path');

const list = [
  { name: 'nokcropping', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096751-1-scaled.png' },
  { name: 'nok-genteng', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096743_page-0001-scaled.jpg' },
  { name: 'nokbulat', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096750-scaled.png' },
  { name: 'nok-atap-standart', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/08/Group-48096998.jpg' },
  { name: 'atap-lengkung', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096751-3-scaled.png' },
  { name: 'nok-spc', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096751-scaled.png' },
  { name: 'turbin-ventilator', url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096751-2-1-scaled.png' }
];

async function run() {
  const dir = path.join(__dirname, 'container_787_images');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  for (const item of list) {
    const ext = path.extname(item.url);
    const dest = path.join(dir, `${item.name}${ext}`);
    console.log(`Downloading ${item.name} from ${item.url}...`);
    try {
      const res = await fetch(item.url);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(dest, buf);
      console.log(`  Saved ${item.name}${ext} (${buf.length} bytes)`);
    } catch (e) {
      console.log(`  Error: ${e.message}`);
    }
  }
}

run();
