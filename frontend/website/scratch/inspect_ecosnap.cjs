const fs = require('fs');
const html = fs.readFileSync('frontend/website/scratch/roofing_atap/ecosnap.html', 'utf8');

// Search for images and background images
const bgMatches = [...html.matchAll(/url\(['"]?([^'")]+)['"]?\)/gi)].map(m => m[1]);
console.log('Background images:');
console.log([...new Set(bgMatches)].filter(u => u.includes('wp-content')));

const imgMatches = [...html.matchAll(/<img[^>]+src=['"]([^'"]+)['"]/gi)].map(m => m[1]);
console.log('Img sources:');
console.log([...new Set(imgMatches)].filter(u => u.includes('wp-content')));
