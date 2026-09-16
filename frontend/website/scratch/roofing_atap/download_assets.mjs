import fs from 'fs';
import https from 'https';
import path from 'path';

const files = [
  'ecoclip',
  'ecosnap',
  'ecospan',
  'ecotrim',
  'econine',
  'gelombang-bulat',
  'kr3',
  'kr5'
];

const targetDir = 'public/assets/roofing-walling/atap';
if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });

const allUrls = new Set();

for (const id of files) {
  const html = fs.readFileSync(`scratch/roofing_atap/${id}.html`, 'utf8');
  const imgRegex = /src=["'](https:\/\/kencanaindonesia\.co\.id\/wp-content\/uploads\/[^"']+)["']/gi;
  let m;
  while ((m = imgRegex.exec(html)) !== null) {
    const u = m[1];
    if (
      !u.includes('the7') &&
      !u.includes('plugins') &&
      !u.includes('wp-includes') &&
      !u.includes('logo') &&
      !u.includes('Kencana-Store')
    ) {
      allUrls.add(u);
    }
  }
}

console.log(`Found ${allUrls.size} unique product assets to check/download.`);

function download(url, dest) {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(res.headers.location, dest).then(resolve);
      }
      if (res.statusCode !== 200) {
        console.error(`Failed ${res.statusCode} for ${url}`);
        return resolve(false);
      }
      const fileStream = fs.createWriteStream(dest);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        resolve(true);
      });
    }).on('error', (err) => {
      console.error(`Error ${url}:`, err.message);
      resolve(false);
    });
  });
}

async function run() {
  for (const u of allUrls) {
    const filename = path.basename(new URL(u).pathname);
    const dest = path.join(targetDir, filename);
    if (!fs.existsSync(dest)) {
      console.log(`Downloading ${filename}...`);
      await download(u, dest);
    } else {
      console.log(`Already exists: ${filename}`);
    }
  }
  console.log('All downloads completed.');
}

run();

