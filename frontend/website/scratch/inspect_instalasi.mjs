import fs from 'fs';

const html = fs.readFileSync('scratch/live_pipa_galvanis.html', 'utf8');

const instTarget = html.indexOf('id="Instalasi"');
if (instTarget !== -1) {
  console.log('Target found:');
  console.log(html.slice(instTarget, instTarget + 2000));
} else {
  console.log('id="Instalasi" not found, looking for Instalasi headings:');
  const regex = /<[^>]+>Instalasi<\/[^>]+>/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    console.log(m[0], 'at pos', m.index);
    console.log(html.slice(m.index, m.index + 500));
  }
}

