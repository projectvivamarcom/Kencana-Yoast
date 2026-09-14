import fs from 'fs';

const html = fs.readFileSync('scratch/talang.html', 'utf8');
const widgets = [...html.matchAll(/<div class="elementor-widget-container">([\s\S]*?)<\/div>/g)];

console.log(`Total widgets in talang.html: ${widgets.length}`);
for (let i = 45; i < 65 && i < widgets.length; i++) {
  const w = widgets[i][1];
  console.log(`\n--- Widget ${i} ---`);
  console.log(w.trim());
}

