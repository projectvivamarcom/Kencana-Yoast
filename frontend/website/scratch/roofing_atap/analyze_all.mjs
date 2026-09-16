import fs from 'fs';
import path from 'path';

const files = [
  'ecoclip',
  'ecosnap',
  'ecospan',
  'ecotrim',
  'econine',
  'gelombang-bulat',
  'kr3',
  'kr5'
];

const results = {};

for (const id of files) {
  const html = fs.readFileSync(`scratch/roofing_atap/${id}.html`, 'utf8');
  
  // Extract Title
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1] : '';

  // Extract Canonical
  const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1] : '';

  // Extract H1 / H2
  const headings = [];
  const hRegex = /<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m;
  while ((m = hRegex.exec(html)) !== null) {
    const text = m[2].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
    if (text && text.length < 200 && !headings.includes(text)) {
      headings.push(text);
    }
  }

  // Extract all non-standard images
  const images = [];
  const imgRegex = /src=["']([^"']+)["']/gi;
  while ((m = imgRegex.exec(html)) !== null) {
    const src = m[1];
    if (
      !src.startsWith('data:') &&
      !src.includes('wp-includes') &&
      !src.includes('plugins') &&
      !src.includes('the7') &&
      !src.includes('logo') &&
      !images.includes(src)
    ) {
      images.push(src);
    }
  }

  results[id] = { title, canonical, headings, images };
}

console.log(JSON.stringify(results, null, 2));

