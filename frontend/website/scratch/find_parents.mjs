import fs from 'fs';

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/11338/content.md', 'utf8');

// Find all top-level section containers in the content
const regex = /<div class="elementor-element elementor-element-([a-f0-9]+)[^"]*e-parent[^"]*"[^>]*>/g;
let m;
while ((m = regex.exec(content)) !== null) {
  const id = m[1];
  console.log('Top level parent id:', id, 'pos:', m.index);
}

