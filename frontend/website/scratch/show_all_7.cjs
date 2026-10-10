const fs = require('fs');
const path = require('path');

const targets = [
  { name: 'nokcropping', id: '88235' },
  { name: 'nok-genteng', id: '38620' },
  { name: 'nokbulat', id: '88186' },
  { name: 'nok-atap-standart', id: '88270' },
  { name: 'atap-lengkung', id: '88247' },
  { name: 'nok-spc', id: '88209' },
  { name: 'turbin-ventilator', id: '88288' }
];

for (const t of targets) {
  console.log(`\n========================================\nPRODUCT: ${t.name}\n========================================`);
  const cssPath = path.join(__dirname, `post-${t.id}_${t.name}.css`);
  if (!fs.existsSync(cssPath)) continue;
  const css = fs.readFileSync(cssPath, 'utf8');

  const ruleRegex = /([^{}]+)\{([^{}]*background(?:-image)?:\s*url\([^)]+\)[^{}]*)\}/gi;
  let match;
  while ((match = ruleRegex.exec(css)) !== null) {
    const sel = match[1].trim().split(',')[0].trim();
    const body = match[2].trim();
    const urlMatch = body.match(/url\(["']?([^"')]+)["']?\)/i);
    const u = urlMatch ? urlMatch[1] : '';
    if (!u.includes('Group-48096289') && !u.includes('Group-48096290') && !u.includes('Group-48096291') && !u.includes('Group-48096292') && !u.includes('Group-48096293') && !u.includes('Group-48096489')) {
      console.log(`Selector: ${sel}`);
      console.log(`  Url: ${u}`);
    }
  }
}
