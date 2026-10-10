const fs = require('fs');

const html = fs.readFileSync('frontend/website/scratch/page_nok-genteng.html', 'utf8');

// Find all css links
const cssLinks = [...html.matchAll(/<link[^>]+href=["']([^"']+\.css[^"']*)["']/gi)].map(m => m[1]);
console.log('CSS links:', cssLinks);

// Search for all background URLs in html
const bgUrls = [...html.matchAll(/url\(["']?([^"')]+)["']?\)/gi)].map(m => m[1]);
console.log('Inline background URLs:', [...new Set(bgUrls)]);

// Also check for post-XXXX.css which Elementor uses for container styles!
const postCss = cssLinks.filter(u => u.includes('post-') || u.includes('elementor'));
console.log('Elementor post CSS files:', postCss);
