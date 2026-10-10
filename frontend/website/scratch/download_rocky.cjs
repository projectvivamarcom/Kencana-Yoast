const fs = require('fs');
const path = require('path');
const https = require('https');

const urls = [
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096725-scaled.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096593.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096590-2.png',
  'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096589-1.png'
];

const outDir = 'scratch/rocky_downloads';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

async function download(url) {
  const filename = path.basename(url);
  const dest = path.join(outDir, filename);
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) {
        console.error(`Failed ${url}: ${res.statusCode}`);
        return resolve();
      }
      const stream = fs.createWriteStream(dest);
      res.pipe(stream);
      stream.on('finish', () => {
        console.log(`Saved ${dest}`);
        resolve();
      });
    }).on('error', reject);
  });
}

(async () => {
  for (const u of urls) {
    await download(u);
  }
})();

