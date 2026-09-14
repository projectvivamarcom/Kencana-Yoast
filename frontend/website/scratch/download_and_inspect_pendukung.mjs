import https from 'https';
import fs from 'fs';
import path from 'path';

const outDir = 'public/assets/pendukung';
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const cssImages = JSON.parse(fs.readFileSync('scratch/css_images.json', 'utf8'));
const scraped = JSON.parse(fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/scratch/scrape_pendukung_pages.json', 'utf8'));

const allUrls = new Set();

for (const group in cssImages) {
  cssImages[group].forEach(u => allUrls.add(u));
}

for (const key in scraped) {
  scraped[key].images.forEach(img => {
    if (img.src && !img.src.startsWith('data:')) {
      allUrls.add(img.src);
    }
  });
}

console.log(`Total unique image URLs to download: ${allUrls.size}`);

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
  const manifest = [];
  for (const u of allUrls) {
    const filename = path.basename(new URL(u).pathname);
    const dest = path.join(outDir, filename);
    try {
      if (!fs.existsSync(dest)) {
        await download(u, dest);
        console.log(`Downloaded: ${filename}`);
      } else {
        console.log(`Already exists: ${filename}`);
      }
      manifest.push({ url: u, file: filename, size: fs.statSync(dest).size });
    } catch (e) {
      console.error(`Error downloading ${u}: ${e.message}`);
    }
  }
  fs.writeFileSync('scratch/pendukung_manifest.json', JSON.stringify(manifest, null, 2));
}

run();

