const fs = require('fs');
const path = require('path');

const targets = [
  'nokcropping',
  'nok-genteng',
  'nokbulat',
  'nok-atap-standart',
  'atap-lengkung',
  'nok-spc',
  'turbin-ventilator'
];

for (const name of targets) {
  const html = fs.readFileSync(path.join(__dirname, `page_${name}.html`), 'utf8');
  console.log(`\n========================================\nPRODUCT: ${name}\n========================================`);
  // Find where Gambar Teknis button is
  const gtPos = html.indexOf('Gambar Teknis');
  if (gtPos !== -1) {
    // Look backward 2000 chars and forward 1000 chars
    const sectionHtml = html.slice(Math.max(0, gtPos - 2500), gtPos + 1000);
    // find all data-id in this section
    const dataIds = [...sectionHtml.matchAll(/data-id="([^"]+)"/g)].map(m => m[1]);
    console.log('Container IDs around feature section:', dataIds);

    // find all img tags in this section
    const imgTags = [...sectionHtml.matchAll(/<img[^>]+>/g)].map(m => m[0]);
    console.log('Img tags in this section:', imgTags.length);
    for (const img of imgTags) {
      console.log('  ', img.slice(0, 150));
    }
  }
}
