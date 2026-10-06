const fs = require('fs');

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/0415766d-bf9c-41c9-a808-9f4895fa5205/.system_generated/steps/10/content.md', 'utf8');

[34963, 37795, 109357].forEach(id => {
  const regex = new RegExp(`href=['"]([^'"]*post-${id}[^'"]*)['"]`, 'g');
  let m;
  while ((m = regex.exec(content)) !== null) {
    console.log(id, m[1]);
  }
});
