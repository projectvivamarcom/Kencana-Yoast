const fs = require('fs');

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/0415766d-bf9c-41c9-a808-9f4895fa5205/.system_generated/steps/10/content.md', 'utf8');

const needle = '3df125d';
const idx = content.indexOf(needle);
if (idx !== -1) {
  console.log(content.substring(idx, idx + 5000));
} else {
  console.log('Not found');
}
