const fs = require('fs');

const html = fs.readFileSync('frontend/website/scratch/page_nok-genteng.html', 'utf8');

const start = html.indexOf('data-id="10b9108"');
console.log('HTML from 10b9108:\n');
console.log(html.slice(start, start + 3500));
