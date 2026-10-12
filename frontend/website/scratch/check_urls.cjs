const fs = require('fs');
const css = fs.readFileSync('scratch/post-88288_turbin-ventilator.css', 'utf8');
const regex = /url\(["']?([^"')]+)["']?\)/gi;
let m;
const list = [];
while ((m = regex.exec(css)) !== null) {
  list.push(m[1]);
}
console.log([...new Set(list)]);
