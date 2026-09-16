import fs from 'fs';

const html = fs.readFileSync('scratch/live_pipa_galvanis.html', 'utf8');
const p = html.indexOf('data-id="b5cdd23"');
const sub = html.slice(p, p + 2500);
const imgMatch = sub.match(/data-src=["']([^"']+)["']/);
console.log('Image inside 40x40 detail dropbar:', imgMatch ? imgMatch[1] : 'not found');

