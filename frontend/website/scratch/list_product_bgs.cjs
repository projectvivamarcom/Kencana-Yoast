const fs = require('fs');
const path = require('path');

const targets = [
  { name: 'nokcropping', id: '88235' }, // let's verify id
  { name: 'nok-genteng', id: '38620' },
  { name: 'nokbulat', id: '88168' },
  { name: 'nok-atap-standart', id: '88270' },
  { name: 'atap-lengkung', id: '88247' },
  { name: 'nok-spc', id: '88209' },
  { name: 'turbin-ventilator', id: '88288' }
];

for (const t of targets) {
  console.log(`\n========================================\nPRODUCT: ${t.name}\n========================================`);
  const files = fs.readdirSync(__dirname).filter(f => f.startsWith(`post-`) && f.endsWith(`_${t.name}.css`));
  for (const f of files) {
    const css = fs.readFileSync(path.join(__dirname, f), 'utf8');
    const bgRegex = /url\(["']?([^"')]+?\.(?:png|jpg|jpeg|webp))["']?\)/gi;
    let match;
    const bgs = [];
    while ((match = bgRegex.exec(css)) !== null) {
      bgs.push(match[1]);
    }
    const unique = [...new Set(bgs)].filter(u => !u.includes('Group-48096289') && !u.includes('Group-48096290') && !u.includes('Group-48096291') && !u.includes('Group-48096292') && !u.includes('Group-48096293') && !u.includes('Group-48096489'));
    console.log(`File ${f}:`);
    for (const u of unique) {
      console.log(`  ${u}`);
    }
  }
}
