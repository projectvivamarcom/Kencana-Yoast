const fs = require('fs');
const path = require('path');

const updates = [
  {
    file: path.join(__dirname, '../pages/detail-produk-roofing-wailing-genteng-genteng-cakra.vue'),
    bgClass: 'bg-gradient-to-b from-blue-50/70 via-slate-50/50 to-blue-50/30 border-blue-100/80'
  },
  {
    file: path.join(__dirname, '../pages/detail-produk-roofing-wailing-genteng-genteng-klasik.vue'),
    bgClass: 'bg-gradient-to-b from-red-50/60 via-slate-50/50 to-red-50/30 border-red-100/80'
  },
  {
    file: path.join(__dirname, '../pages/detail-produk-roofing-wailing-genteng-genteng-rocky.vue'),
    bgClass: 'bg-gradient-to-b from-orange-50/60 via-slate-50/50 to-orange-50/30 border-orange-100/80'
  },
  {
    file: path.join(__dirname, '../pages/detail-produk-roofing-wailing-genteng-genteng-tora-tora.vue'),
    bgClass: 'bg-gradient-to-b from-amber-50/50 via-slate-50/50 to-stone-50/30 border-amber-100/80'
  }
];

for (const u of updates) {
  let content = fs.readFileSync(u.file, 'utf8');
  const target = ':showcase-items="showcaseItems"';
  const replacement = `:showcase-items="showcaseItems"\n      showcase-bg-class="${u.bgClass}"`;
  if (content.includes(replacement)) {
    console.log(path.basename(u.file), 'already has showcase-bg-class');
  } else if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync(u.file, content, 'utf8');
    console.log(path.basename(u.file), 'updated with showcase-bg-class');
  } else {
    console.log(path.basename(u.file), 'target not found!');
  }
}
