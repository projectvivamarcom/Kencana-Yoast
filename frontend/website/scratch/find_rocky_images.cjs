const fs = require('fs');
const text = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/509316c7-aff4-4380-ac82-6ea25b9130a8/.system_generated/steps/325/content.md', 'utf8');
const matches = text.match(/https?:\/\/[^\s"'<>]+?\.(?:png|webp|jpg|jpeg)/gi) || [];
console.log([...new Set(matches)].join('\n'));

