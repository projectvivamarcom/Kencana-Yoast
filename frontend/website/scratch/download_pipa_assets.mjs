import https from 'https';
import fs from 'fs';
import path from 'path';

const outDir = 'public/assets/struktural';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const urls = [
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/07/10-pipa-galvanis.webp',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096841-1_page-0001-scaled.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096967.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096841-2_page-0001-1-scaled.jpg',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096809-2.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096810.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096811.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096812.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/07/Group-48096813.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096814-scaled.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/08/pipa-galvanis-1.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/08/pipa-galvanis-2.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/Mask-group-3.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/Mask-group-1-1.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/Group-48096966.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/08/pipa-galvanis-15x35-1.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/Mask-group-3-1.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2026/05/Mask-group-4.png'
];

function download(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed ${res.statusCode} for ${url}`));
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve(dest);
      });
    }).on('error', err => {
      reject(err);
    });
  });
}

async function run() {
  for (const u of urls) {
    const filename = path.basename(new URL(u).pathname);
    const dest = path.join(outDir, filename);
    if (!fs.existsSync(dest)) {
      try {
        await download(u, dest);
        console.log(`Downloaded: ${filename}`);
      } catch (e) {
        console.error(`Error downloading ${u}: ${e.message}`);
      }
    } else {
      console.log(`Already exists: ${filename}`);
    }
  }
}

run();

