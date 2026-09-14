import https from 'https';
import fs from 'fs';
import path from 'path';

const outDir = 'public/assets/pendukung';
const cards = JSON.parse(fs.readFileSync('scratch/hub_cards_parsed.json', 'utf8'));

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
  for (const c of cards) {
    if (c.image) {
      const filename = path.basename(new URL(c.image).pathname);
      const dest = path.join(outDir, filename);
      if (!fs.existsSync(dest)) {
        try {
          await download(c.image, dest);
          console.log(`Downloaded card image: ${filename}`);
        } catch (e) {
          console.error(`Error downloading ${c.image}: ${e.message}`);
        }
      } else {
        console.log(`Card image already exists: ${filename}`);
      }
    }
  }
}

run();

