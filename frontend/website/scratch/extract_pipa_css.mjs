import https from 'https';
import fs from 'fs';

const html = fs.readFileSync('scratch/live_pipa_galvanis.html', 'utf8');

// Find all CSS links
const cssLinks = [...html.matchAll(/href=['"]([^'"]+elementor\/css\/[^'"]+)['"]/g)].map(m => m[1]);
console.log('CSS links:', cssLinks);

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
  for (const c of cssLinks) {
    const css = await fetchText(c);
    const regex = /url\(['"]?([^'")]+)['"]?\)/g;
    const matches = [];
    let m;
    while ((m = regex.exec(css)) !== null) {
      if (!matches.includes(m[1]) && !m[1].startsWith('data:')) {
        matches.push(m[1]);
      }
    }
    if (matches.length) {
      console.log(`\n=== ${c} (${matches.length} bg images) ===`);
      matches.forEach(img => console.log('  ', img));
    }
  }
}

run();

