const fs = require('fs');
const content = fs.readFileSync('scratch/baut.html', 'utf8');
const regex = /https:\/\/kencanaindonesia\.co\.id\/wp-content\/uploads\/[^\s"'()<]+/g;
const matches = [...new Set(content.match(regex) || [])];
console.log('Matches:', JSON.stringify(matches, null, 2));
