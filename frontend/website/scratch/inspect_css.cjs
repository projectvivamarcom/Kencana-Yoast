const fs = require('fs');
const html = fs.readFileSync('frontend/website/scratch/live_ecosnap.html', 'utf8');

const id = 'bc5dae3';
console.log('Matches for', id, ':');
let pos = 0;
while (true) {
  const idx = html.indexOf(id, pos);
  if (idx === -1) break;
  console.log('Found at:', idx);
  console.log(html.slice(Math.max(0, idx - 100), Math.min(html.length, idx + 200)));
  pos = idx + id.length;
}

// Check linked stylesheets in html
const cssLinks = [...html.matchAll(/<link[^>]+rel=['"]stylesheet['"][^>]+href=['"]([^'"]+)['"]/gi)].map(m => m[1]);
console.log('Elementor css links:');
cssLinks.filter(u => u.includes('elementor') || u.includes('post-') || u.includes('uploads')).forEach(u => console.log(u));

