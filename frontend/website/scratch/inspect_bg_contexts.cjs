const fs = require('fs');
const path = require('path');

const targets = [
  { name: 'nokcropping', id: '88235' },
  { name: 'nok-genteng', id: '38620' },
  { name: 'nokbulat', id: '88186' },
  { name: 'nok-atap-standart', id: '88270' },
  { name: 'atap-lengkung', id: '88247' },
  { name: 'nok-spc', id: '88209' },
  { name: 'turbin-ventilator', id: '88288' }
];

for (const t of targets) {
  console.log(`\n========================================\nPRODUCT: ${t.name}\n========================================`);
  const cssPath = path.join(__dirname, `post-${t.id}_${t.name}.css`);
  if (!fs.existsSync(cssPath)) continue;
  const css = fs.readFileSync(cssPath, 'utf8');
  const htmlPath = path.join(__dirname, `page_${t.name}.html`);
  const html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';

  // Extract rules with background or background-image
  // Elementor rules typically look like: .elementor-element.elementor-element-xxxx{background-image:url(...)}
  const ruleRegex = /([^{}]+)\{([^{}]*background(?:-image)?:\s*url\([^)]+\)[^{}]*)\}/gi;
  let match;
  while ((match = ruleRegex.exec(css)) !== null) {
    const selector = match[1].trim();
    const body = match[2].trim();
    const urlMatch = body.match(/url\(["']?([^"')]+)["']?\)/i);
    const imgUrl = urlMatch ? urlMatch[1] : '';

    // Ignore global or noise icons
    if (imgUrl.includes('Group-48096289') || imgUrl.includes('Group-48096290') || 
        imgUrl.includes('Group-48096291') || imgUrl.includes('Group-48096292') || 
        imgUrl.includes('Group-48096293') || imgUrl.includes('Group-48096489')) {
      continue;
    }

    // Find context of selector in html
    // Selector usually contains elementor-element-XXXXXXX
    const elemIdMatch = selector.match(/elementor-element-([a-z0-9]+)/i);
    let htmlContext = '';
    if (elemIdMatch && html) {
      const elemId = elemIdMatch[1];
      const pos = html.indexOf(elemId);
      if (pos !== -1) {
        const start = Math.max(0, pos - 200);
        const end = Math.min(html.length, pos + 400);
        htmlContext = html.slice(start, end).replace(/\s+/g, ' ');
      }
    }

    console.log(`Selector: ${selector}`);
    console.log(`  Image: ${imgUrl}`);
    if (htmlContext) {
      // Find nearby headings or text
      const headingMatch = htmlContext.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/i);
      if (headingMatch) {
        console.log(`  Nearby Heading: ${headingMatch[1].replace(/<[^>]+>/g, '').trim()}`);
      }
      console.log(`  Context snippet: ${htmlContext.slice(0, 200)}...`);
    }
  }
}
