const fs = require('fs');
const content = fs.readFileSync('scratch/post-93767.css', 'utf8');
const rules = content.split('}');
for (const rule of rules) {
  if (rule.includes('url(')) {
    console.log('--- RULE ---');
    console.log(rule.trim());
  }
}
