const fs = require('fs');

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
  console.log(`\n========================================\nPRODUCT: ${name}\n========================================`);
  const html = fs.readFileSync(`frontend/website/scratch/page_${name}.html`, 'utf8');
  const urls = [...html.matchAll(/https?:\/\/[^\s"'<>]+\.(?:png|jpg|jpeg|webp)/gi)].map(m => m[0]);
  const filtered = [...new Set(urls)].filter(u => {
    const l = u.toLowerCase();
    return !l.includes('logo') && !l.includes('icon') && !l.includes('whatsapp') && 
           !l.includes('mican') && !l.includes('kencana-store') && !l.includes('fonts') &&
           !l.includes('plugins') && !l.includes('themes');
  });
  console.log(filtered.join('\n'));
}
