import https from 'https';
import fs from 'fs';

const url = 'https://kencanaindonesia.co.id/detail-produk-struktural-pipa-galvanis/';

function fetchHtml(u) {
  return new Promise(resolve => {
    https.get(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', err => resolve(''));
  });
}

async function run() {
  const html = await fetchHtml(url);
  fs.writeFileSync('scratch/live_pipa_galvanis.html', html, 'utf8');
  console.log(`Saved scratch/live_pipa_galvanis.html (${html.length} bytes)`);

  // extract postCss
  const postCssMatches = [...html.matchAll(/id=['"]elementor-post-(\d+)-css['"][^>]*href=['"]([^'"]+)['"]/g)];
  console.log('Post CSS:', postCssMatches.map(m => m[2]));

  // extract all images
  const imgMatches = [...html.matchAll(/<img[^>]+src=['"]([^'"]+)['"][^>]*>/g)].map(m => m[1]).filter(u => !u.startsWith('data:'));
  console.log(`Images found (${imgMatches.length}):`);
  [...new Set(imgMatches)].forEach(img => console.log('  ', img));

  // extract all text in widgets
  const widgets = [...html.matchAll(/<div class="elementor-widget-container">([\s\S]*?)<\/div>/g)];
  console.log(`\nTotal widgets: ${widgets.length}`);
  widgets.forEach((w, i) => {
    const txt = w[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const imgs = [...w[1].matchAll(/src=['"]([^'"]+)['"]/g)].map(m => m[1]).filter(u => !u.startsWith('data:'));
    if (txt || imgs.length) {
      console.log(`\n[Widget ${i}]`);
      if (txt) console.log(`  Text: ${txt.slice(0, 200)}`);
      if (imgs.length) console.log(`  Imgs: ${imgs}`);
    }
  });
}

run();

