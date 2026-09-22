const fs = require('fs');
const content = fs.readFileSync('scratch/baut.html', 'utf8');
// Find parent e-con blocks
const parentRegex = /<div [^>]*class="[^"]*e-parent[^"]*"[^>]*>([\s\S]*?)(?=<div [^>]*class="[^"]*e-parent|$)/g;
let match;
let i = 0;
while ((match = parentRegex.exec(content)) !== null) {
  const text = match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const imgs = [...new Set(match[1].match(/https:\/\/kencanaindonesia\.co\.id\/wp-content\/uploads\/[^\s"'()<]+/g) || [])];
  console.log(`Parent ${i++}:`);
  console.log('  Text:', text.slice(0, 150));
  console.log('  Images:', imgs);
}
