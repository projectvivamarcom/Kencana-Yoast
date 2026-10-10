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
  const html = fs.readFileSync(`frontend/website/scratch/page_${name}.html`, 'utf8');
  const urls = [...html.matchAll(/https?:\/\/[^\s"'<>]+\.(?:png|jpg|jpeg|webp)/gi)].map(m => m[0]);
  const unique = [...new Set(urls)].filter(u => {
    const l = u.toLowerCase();
    return !l.includes('logo') && !l.includes('icon') && !l.includes('whatsapp') && 
           !l.includes('mican') && !l.includes('kencana-store') && !l.includes('fonts') &&
           !l.includes('plugins') && !l.includes('themes') && !l.includes('-300x') && 
           !l.includes('-768x') && !l.includes('-1024x') && !l.includes('-1536x') && 
           !l.includes('-2048x') && !l.includes('-672x') && !l.includes('-1008x') && 
           !l.includes('-1344x') && !l.includes('-197x') && !l.includes('.webp') &&
           !l.includes('Mask-group-') && !l.includes('Group-48096589');
  });
  console.log(`\n================ ${name} ================`);
  for (const u of unique) console.log(u);
}
