const fs = require('fs');

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/0415766d-bf9c-41c9-a808-9f4895fa5205/.system_generated/steps/10/content.md', 'utf8');

const regex = /data-elementor-id="(\d+)"/g;
let match;
while ((match = regex.exec(content)) !== null) {
  console.log('elementor id:', match[1]);
}
