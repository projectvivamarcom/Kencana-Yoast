const fs = require('fs');
const path = require('path');

const imgs = [
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/nok-genteng-hitam.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096743_page-0001-scaled.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/nokkk.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096745_page-0001-scaled.jpg'
];

async function download() {
  const dir = path.join(__dirname, 'test_nok_genteng');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  for (const url of imgs) {
    const fn = path.basename(url);
    const dest = path.join(dir, fn);
    console.log(`Downloading ${url}...`);
    const res = await fetch(url);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    console.log(`Saved ${fn} (${buf.length} bytes)`);
  }
}

download();
