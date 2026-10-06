const https = require('https');
const fs = require('fs');
const path = require('path');

const images = [
  {
    url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/03/Group-48097006-1.png',
    filename: 'hero-section-1.webp',  // will save as png but rename to fit existing names
    filenameActual: 'hero-section-1-new.png'
  },
  {
    url: 'https://kencanaindonesia.co.id/wp-content/uploads/2025/03/header-photo1-1.webp',
    filenameActual: 'header-photo1-1.webp'
  },
  {
    url: 'https://kencanaindonesia.co.id/wp-content/uploads/2026/08/header-photo2.webp',
    filenameActual: 'header-photo2.webp'
  }
];

const destDir = 'C:/Kencana-Yoast/frontend/website/public/assets/img';

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        file.close();
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log(`Downloaded: ${dest} (${fs.statSync(dest).size} bytes)`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function main() {
  for (const img of images) {
    const dest = path.join(destDir, img.filenameActual);
    console.log(`Downloading ${img.url} -> ${dest}`);
    try {
      await download(img.url, dest);
    } catch (err) {
      console.error(`Failed: ${err.message}`);
    }
  }
}

main();
