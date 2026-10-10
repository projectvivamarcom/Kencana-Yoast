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
  const filePath = path.join(__dirname, `page_${name}.html`);
  if (!fs.existsSync(filePath)) continue;
  const html = fs.readFileSync(filePath, 'utf8');

  console.log(`\n========================================\nPRODUCT: ${name}\n========================================`);
  
  // Find all URLs matching wp-content/uploads/
  const wpMatches = html.match(/https?:\/\/[^\s"'<>]+?wp-content\/uploads\/[^\s"'<>]+\.(?:png|webp|jpg|jpeg)/gi) || [];
  const uniqueUrls = [...new Set(wpMatches)];
  
  // Filter out logo, footer, header, whatsapp, mican, etc.
  const productUrls = uniqueUrls.filter(u => {
    const l = u.toLowerCase();
    return !l.includes('logo') && !l.includes('icon') && !l.includes('whatsapp') && 
           !l.includes('mican') && !l.includes('kencana-store') && !l.includes('footer') &&
           !l.includes('header') && !l.includes('fav');
  });

  for (const url of productUrls) {
    console.log(url);
  }
}
