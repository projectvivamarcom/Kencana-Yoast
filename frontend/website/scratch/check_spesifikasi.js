import fs from 'fs';
const html = fs.readFileSync('frontend/website/scratch/page_atap-lengkung.html', 'utf8');

let idx = 0;
while ((idx = html.indexOf('the7-e-sticky-row-yes', idx)) !== -1) {
  console.log('--- FOUND the7-e-sticky-row-yes AT', idx);
  console.log(html.substring(Math.max(0, idx - 100), idx + 200));
  idx += 20;
}

