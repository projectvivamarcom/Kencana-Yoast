const fs = require('fs');

const html = fs.readFileSync('frontend/website/scratch/page_nok-genteng.html', 'utf8');

// Find all parent containers
const parentRegex = /<div class="[^"]*e-parent[^"]*"[^>]*data-id="([^"]+)"[^>]*>/gi;
let m;
while ((m = parentRegex.exec(html)) !== null) {
  const dataId = m[1];
  const tagStart = m.index;
  // find next 500 chars to see headings or child elements
  const snippet = html.slice(tagStart, tagStart + 600);
  const headings = [...snippet.matchAll(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi)].map(h => h[1].replace(/<[^>]+>/g, '').trim());
  console.log(`Parent Container data-id: ${dataId}`);
  console.log(`  Headings inside:`, headings);
}
