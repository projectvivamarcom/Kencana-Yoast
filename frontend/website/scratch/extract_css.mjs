import https from 'https';
import fs from 'fs';

const urls = [
  { name: 'hub', url: 'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-89609.css' },
  { name: 'talang', url: 'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-37369.css' },
  { name: 'baut', url: 'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-93767.css' },
  { name: 'insulasi', url: 'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-89655.css' }
];

function fetchText(url) {
  return new Promise(resolve => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', () => resolve(''));
  });
}

async function run() {
  const result = {};
  for (const item of urls) {
    const css = await fetchText(item.url);
    const regex = /url\(['"]?([^'")]+)['"]?\)/g;
    const matches = [];
    let m;
    while ((m = regex.exec(css)) !== null) {
      if (!matches.includes(m[1]) && !m[1].startsWith('data:')) {
        matches.push(m[1]);
      }
    }
    result[item.name] = matches;
    console.log(`=== ${item.name} (${matches.length} images) ===`);
    matches.forEach(m => console.log('  ', m));
  }
  fs.writeFileSync('scratch/css_images.json', JSON.stringify(result, null, 2));
}

run();

