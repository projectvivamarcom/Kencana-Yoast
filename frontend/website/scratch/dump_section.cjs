const fs = require('fs');

const html = fs.readFileSync('frontend/website/scratch/page_nok-genteng.html', 'utf8');

const start = html.indexOf('data-id="8ce3916"');
const end = html.indexOf('data-id="a5f4eff"');

console.log('HTML from 8ce3916 to a5f4eff:\n');
console.log(html.slice(start, end));
