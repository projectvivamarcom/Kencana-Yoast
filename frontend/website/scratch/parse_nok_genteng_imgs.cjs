const fs = require('fs');

const html = fs.readFileSync('frontend/website/scratch/page_nok-genteng.html', 'utf8');

// Find all occurrences of <img>
const imgRegex = /<img[^>]+>/gi;
let match;
let count = 0;
while ((match = imgRegex.exec(html)) !== null) {
  const imgTag = match[0];
  // extract data-src, src, srcset, data-srcset
  const dataSrc = (imgTag.match(/data-src=["']([^"']+)["']/i) || [])[1];
  const src = (imgTag.match(/\ssrc=["']([^"']+)["']/i) || [])[1];
  const dataLazySrc = (imgTag.match(/data-lazy-src=["']([^"']+)["']/i) || [])[1];
  const alt = (imgTag.match(/alt=["']([^"']*)["']/i) || [])[1];
  const className = (imgTag.match(/class=["']([^"']*)["']/i) || [])[1];
  console.log(`[IMG ${count++}]`);
  console.log('  data-src:', dataSrc);
  console.log('  data-lazy-src:', dataLazySrc);
  console.log('  src:', src?.slice(0, 80));
  console.log('  alt:', alt);
  console.log('  class:', className);
}
