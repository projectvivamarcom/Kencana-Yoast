const fs = require('fs');
const path = require('path');

const pagesDir = 'c:/Kencana-Yoast/frontend/website/pages';
const detailFiles = fs.readdirSync(pagesDir).filter(f => f.startsWith('detail-produk-'));

const composableSet = new Set();
const componentSet = new Set();

for (const file of detailFiles) {
  const content = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  const compMatches = content.match(/from\s+['"](~\/components\/[^'"]+)['"]/g) || [];
  for (const m of compMatches) {
    const c = m.match(/['"](~\/components\/[^'"]+)['"]/)[1];
    componentSet.add(c);
  }
  const composableMatches = content.match(/from\s+['"](~\/composables\/[^'"]+)['"]/g) || [];
  for (const m of composableMatches) {
    const c = m.match(/['"](~\/composables\/[^'"]+)['"]/)[1];
    composableSet.add(c);
  }
}
console.log('Composables used by detail pages (' + composableSet.size + '):');
for (const c of Array.from(composableSet).sort()) {
  console.log('  ' + c);
}
console.log('\nComponents used by detail pages (' + componentSet.size + '):');
for (const c of Array.from(componentSet).sort()) {
  console.log('  ' + c);
}
