import https from 'https';
import fs from 'fs';
import path from 'path';

const urls = [
  { id: 'ecoclip', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecolip/' },
  { id: 'ecosnap', url: 'https://kencanaindonesia.co.id/detail-produk-roofing-wailing-atap-ecosnap/' },
  { id: 'ecospan', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecospan-7501000/' },
  { id: 'ecotrim', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-ecotrim-1060/' },
  { id: 'econine', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-econine/' },
  { id: 'gelombang-bulat', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-gelombang-bulat/' },
  { id: 'kr3', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr3-760/' },
  { id: 'kr5', url: 'https://kencanaindonesia.co.id/detail-produk-roofingwailing-atap-kr5-750/' }
];

function fetchHtml(url) {
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchHtml(res.headers.location).then(resolve);
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, html: data }));
    }).on('error', err => resolve({ statusCode: 500, error: err.message }));
  });
}

async function run() {
  const scratchDir = 'scratch/roofing_atap';
  if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });

  for (const item of urls) {
    console.log(`Fetching ${item.id} from ${item.url}...`);
    const res = await fetchHtml(item.url);
    console.log(`Status: ${res.statusCode}, length: ${res.html ? res.html.length : 0}`);
    if (res.html) {
      fs.writeFileSync(path.join(scratchDir, `${item.id}.html`), res.html);
    }
  }
}

run();

