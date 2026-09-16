import fs from 'fs';

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/c46dfd81-9194-4f61-ae8f-c2a88dc0c721/.system_generated/steps/11338/content.md', 'utf8');

let idx = 0;
while ((idx = content.indexOf('id="Tipe"', idx)) !== -1) {
  console.log('Tipe found at:', idx);
  console.log(content.slice(Math.max(0, idx - 200), idx + 400));
  console.log('----------------------------------------------------');
  idx += 10;
}

