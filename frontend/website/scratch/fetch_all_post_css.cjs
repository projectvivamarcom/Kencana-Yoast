const fs = require('fs');
const path = require('path');

const targets = [
  'nokcropping',
  'nok-genteng',
  'nokbulat',
  'nok-atap-standart',
  'atap-lengkung',
  'nok-spc',
  'turbin-ventilator'
];

async function run() {
  for (const name of targets) {
    console.log(`\n========================================\nPRODUCT: ${name}\n========================================`);
    const filePath = path.join(__dirname, `page_${name}.html`);
    if (!fs.existsSync(filePath)) {
      console.log(`File page_${name}.html not found`);
      continue;
    }
    const html = fs.readFileSync(filePath, 'utf8');
    
    // Find page ID
    const pageIdMatch = html.match(/page-id-(\d+)/);
    const pageId = pageIdMatch ? pageIdMatch[1] : null;
    console.log(`Page ID: ${pageId}`);

    // Find all post-[id].css links
    const cssMatches = [...html.matchAll(/href=["']([^"']*elementor\/css\/post-(\d+)\.css[^"']*)["']/gi)];
    for (const cm of cssMatches) {
      const cssUrl = cm[1];
      const id = cm[2];
      console.log(`Found post CSS: ${cssUrl}`);
      try {
        const res = await fetch(cssUrl);
        const css = await res.text();
        fs.writeFileSync(path.join(__dirname, `post-${id}_${name}.css`), css);
        
        // Find background-image: url(...) in css
        const bgRegex = /url\(["']?([^"')]+?\.(?:png|jpg|jpeg|webp))["']?\)/gi;
        let match;
        const bgs = [];
        while ((match = bgRegex.exec(css)) !== null) {
          bgs.push(match[1]);
        }
        const uniqueBgs = [...new Set(bgs)];
        if (uniqueBgs.length > 0) {
          console.log(`  Background images in post-${id}.css:`);
          for (const b of uniqueBgs) {
            console.log(`  -> ${b}`);
          }
        }
      } catch (err) {
        console.error(`  Error fetching ${cssUrl}:`, err.message);
      }
    }
  }
}

run();
