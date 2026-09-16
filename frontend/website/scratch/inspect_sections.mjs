import fs from 'fs';

const html = fs.readFileSync('scratch/live_pipa_galvanis.html', 'utf8');

// Find all elements between wp-page start and footer
const startIdx = html.indexOf('data-elementor-type="wp-page"');
const endIdx = html.indexOf('data-elementor-type="footer"');
const mainHtml = html.slice(startIdx, endIdx);

// Look at all text and images inside each e-con
const chunks = mainHtml.split(/class="[^"]*e-con-boxed[^"]*"/);
console.log(`Found ${chunks.length} chunks`);

chunks.forEach((c, idx) => {
  const text = c.replace(/<style[\s\S]*?<\/style>/gi, '')
                .replace(/<script[\s\S]*?<\/script>/gi, '')
                .replace(/<[^>]+>/g, ' ')
                .trim()
                .replace(/\s+/g, ' ');
  const imgs = [];
  const imgM = c.match(/src=["']([^"']+)["']/g) || [];
  imgM.forEach(m => {
    const src = m.slice(5, -1);
    if (!src.startsWith('data:') && !src.includes('wp-includes')) {
      imgs.push(src.split('/').pop());
    }
  });
  if (text.length > 5 || imgs.length > 0) {
    console.log(`\n--- CHUNK ${idx} ---`);
    console.log('Images: ' + imgs.join(', '));
    console.log('Text: ' + text.slice(0, 300));
  }
});

