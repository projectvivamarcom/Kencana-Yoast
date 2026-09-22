const fs = require('fs');
const content = fs.readFileSync('scratch/baut.html', 'utf8');
const containers = content.match(/class="[^"]*(?:elementor-element|e-con)[^"]*"/g);
console.log('Container matches:', containers ? containers.length : 0);
if (containers) {
  console.log('Sample classes:', containers.slice(0, 10));
}
