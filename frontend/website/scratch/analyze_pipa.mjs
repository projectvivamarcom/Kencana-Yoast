import fs from 'fs';

const html = fs.readFileSync('scratch/live_pipa_galvanis.html', 'utf8');

console.log('=== Title ===');
const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
console.log(titleMatch ? titleMatch[1] : 'No title');

console.log('\n=== Headings ===');
const headingRegex = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
let match;
while ((match = headingRegex.exec(html)) !== null) {
  const text = match[2].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
  if (text) console.log(`h${match[1]}: ${text}`);
}

console.log('\n=== Images ===');
const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*alt=["']([^"']*)["'][^>]*>/gi;
const seen = new Set();
while ((match = imgRegex.exec(html)) !== null) {
  const src = match[1];
  const alt = match[2];
  if (!seen.has(src) && !src.includes('wp-includes') && !src.includes('plugins')) {
    seen.add(src);
    console.log(`${src} | ${alt}`);
  }
}

