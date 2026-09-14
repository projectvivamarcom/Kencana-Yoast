import fs from 'fs';

function inspectPage(filename) {
  const html = fs.readFileSync(filename, 'utf8');
  console.log(`\n========================================`);
  console.log(`ANALYSIS OF: ${filename}`);
  console.log(`========================================`);

  // Find all elementor containers or top sections
  const sections = html.match(/<(div|section)[^>]*class="[^"]*(e-con--top|elementor-top-section|e-parent)[^"]*"[^>]*>([\s\S]*?)<\/\1>/g) 
    || html.match(/<div class="elementor-inner">([\s\S]*?)<\/div>/g) || [];
  console.log(`Total containers: ${sections.length}`);

  sections.forEach((sec, idx) => {
    // extract background image
    const bgMatch = sec.match(/url\(['"]?([^'")]+)['"]?\)/);
    // extract headings
    const headings = [...sec.matchAll(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gs)].map(m => m[1].replace(/<[^>]+>/g, ' ').trim()).filter(Boolean);
    // extract paragraphs
    const paragraphs = [...sec.matchAll(/<p[^>]*>(.*?)<\/p>/gs)].map(m => m[1].replace(/<[^>]+>/g, ' ').trim()).filter(Boolean);
    // extract images
    const images = [...sec.matchAll(/src=['"]([^'"]+)['"]/gs)].map(m => m[1]).filter(u => !u.startsWith('data:'));

    if (headings.length || paragraphs.length || images.length || bgMatch) {
      console.log(`\n--- Section ${idx} ---`);
      if (bgMatch) console.log(`  Background: ${bgMatch[1]}`);
      if (headings.length) console.log(`  Headings: ${JSON.stringify(headings)}`);
      if (paragraphs.length) console.log(`  Paragraphs: ${JSON.stringify(paragraphs.slice(0, 3))}`);
      if (images.length) console.log(`  Images: ${JSON.stringify(images)}`);
    }
  });
}

inspectPage('scratch/talang.html');
inspectPage('scratch/baut.html');
inspectPage('scratch/insulasi.html');
