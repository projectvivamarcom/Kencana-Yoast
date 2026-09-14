import https from 'https';
import fs from 'fs';

const pages = [
  { name: 'hub', url: 'https://kencanaindonesia.co.id/produk-pendukung/' },
  { name: 'talang', url: 'https://kencanaindonesia.co.id/detail-produk-pendukung-talang/' },
  { name: 'baut', url: 'https://kencanaindonesia.co.id/detail-produk-pendukung-baut/' },
  { name: 'insulasi', url: 'https://kencanaindonesia.co.id/detail-produk-pendukung-bubble-insulation/' }
];

function fetchHtml(url) {
  return new Promise(resolve => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', err => resolve(''));
  });
}

async function run() {
  for (const p of pages) {
    const html = await fetchHtml(p.url);
    fs.writeFileSync(`scratch/${p.name}.html`, html);
    console.log(`Saved ${p.name}.html (${html.length} bytes)`);
  }
}

run();

