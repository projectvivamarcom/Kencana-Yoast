const https = require('https');

const slugs = [
  'detail-produk-roofing-wailing-genteng-genteng-cakra',
  'detail-produk-roofing-wailing-genteng-genteng-klasik',
  'detail-produk-roofing-wailing-genteng-genteng-rocky',
  'detail-produk-roofing-wailing-genteng-genteng-tora-tora'
];

async function fetchPage(slug) {
  return new Promise((resolve) => {
    https.get(`https://kencanaindonesia.co.id/${slug}/`, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ slug, data }));
    }).on('error', () => resolve({ slug, data: '' }));
  });
}

async function run() {
  for (const slug of slugs) {
    const { data } = await fetchPage(slug);
    console.log(`\n================== ${slug} ==================`);
    const idx = data.indexOf('id="Aksesoris');
    if (idx !== -1) {
      const nextIdx = data.indexOf('id="Instalasi', idx + 100);
      const sectionHtml = data.substring(idx, nextIdx !== -1 ? nextIdx : idx + 6000);
      
      // Extract links, titles, images
      const matches = [...sectionHtml.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
      console.log('Links / cards:');
      for (const m of matches) {
        const link = m[1];
        const inner = m[2];
        const titleMatch = inner.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/i);
        const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : '';
        const imgMatch = inner.match(/<img[^>]+src=["']([^"']+)["']/i);
        const img = imgMatch ? imgMatch[1] : '';
        if (title || img || link.includes('detail-produk')) {
          console.log(`  Link: ${link} | Title: ${title} | Img: ${img}`);
        }
      }
      
      // Also look for heading or text elements inside container
      const headings = [...sectionHtml.matchAll(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi)];
      console.log('All headings:');
      headings.forEach(h => console.log('  H:', h[1].replace(/<[^>]+>/g, '').trim()));
    } else {
      console.log('id="Aksesoris" not found');
    }
  }
}

run();
