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
  const posIntro = html.indexOf('787c32c');
  if (posIntro !== -1) {
    const chunk = html.slice(posIntro, posIntro + 8000);
    // Find all elementor-element container IDs in this chunk
    const ids = [...chunk.matchAll(/class="[^"]*elementor-element-([a-z0-9]+)[^"]*"/gi)].map(m => m[1]);
    console.log('Element IDs in chunk:', [...new Set(ids)]);
  }
}
