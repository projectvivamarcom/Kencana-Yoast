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
  
  // Find container 787c32c (which holds title and intro text)
  const posIntro = html.indexOf('787c32c');
  // Find sticky bar or spesifikasi container
  const posSticky = html.indexOf('the7_sticky_row');

  if (posIntro !== -1 && posSticky !== -1) {
    const chunk = html.slice(posIntro, posSticky);
    console.log(`Chunk length: ${chunk.length}`);
    // find all data-id
    const dataIds = [...chunk.matchAll(/data-id="([^"]+)"/g)].map(m => m[1]);
    console.log('Containers:', dataIds);
  } else {
    console.log(`posIntro: ${posIntro}, posSticky: ${posSticky}`);
  }
}
