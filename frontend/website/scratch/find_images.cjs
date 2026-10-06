const fs = require('fs');
const path = require('path');

const content = fs.readFileSync('C:/Users/KENCANA/.gemini/antigravity/brain/0415766d-bf9c-41c9-a808-9f4895fa5205/.system_generated/steps/10/content.md', 'utf8');

const regex = /https:\/\/kencanaindonesia\.co\.id\/wp-content\/uploads\/[a-zA-Z0-9_\-\.\/]+(?:\.webp|\.jpg|\.png|\.jpeg)/gi;
const matches = [...new Set(content.match(regex) || [])];

console.log('Total images found:', matches.length);
matches.forEach((url, i) => {
  console.log(`${i}: ${url}`);
});
