const fs = require('fs');
const content = fs.readFileSync('scratch/baut.html', 'utf8');
// search for elementor-section or similar
const matches = content.match(/<section[^>]+elementor-section[^>]*>[\s\S]*?<\/section>/g);
if (matches) {
  console.log(`Found ${matches.length} sections`);
  matches.forEach((s, idx) => {
    // strip tags to see text
    const text = s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    console.log(`Section ${idx}: ${text.slice(0, 200)}...`);
  });
}
