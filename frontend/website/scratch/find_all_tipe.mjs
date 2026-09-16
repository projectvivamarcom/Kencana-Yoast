import fs from 'fs';

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/11338/content.md', 'utf8');

let idx = 0;
while ((idx = content.indexOf('Tipe', idx)) !== -1) {
  console.log('Tipe at pos:', idx);
  console.log(content.slice(Math.max(0, idx - 100), idx + 150));
  console.log('---');
  idx += 4;
}

