const fs = require('fs');
const content = fs.readFileSync('scratch/baut.html', 'utf8');
const lines = content.split('\n');
lines.forEach((line, i) => {
  if (line.includes('Group-4809') || line.includes('baut') || line.includes('Baut')) {
    console.log(`Line ${i}: ${line.slice(0, 200)}...`);
  }
});
