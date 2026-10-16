const fs = require('fs');
const path = require('path');

const updates = [
  {
    file: path.join(__dirname, '../pages/detail-produk-roofing-wailing-genteng-genteng-cakra.vue'),
    bgClass: 'bg-[#F0F5FA] border-blue-200/70'
  },
  {
    file: path.join(__dirname, '../pages/detail-produk-roofing-wailing-genteng-genteng-klasik.vue'),
    bgClass: 'bg-[#FAF3F3] border-rose-200/70'
  },
  {
    file: path.join(__dirname, '../pages/detail-produk-roofing-wailing-genteng-genteng-rocky.vue'),
    bgClass: 'bg-[#FAF4F0] border-orange-200/70'
  },
  {
    file: path.join(__dirname, '../pages/detail-produk-roofing-wailing-genteng-genteng-tora-tora.vue'),
    bgClass: 'bg-[#F6F3EE] border-stone-300/80'
  }
];

for (const u of updates) {
  let content = fs.readFileSync(u.file, 'utf8');
  // Replace existing showcase-bg-class="..." with new bgClass
  const regex = /showcase-bg-class="[^"]*"/;
  if (regex.test(content)) {
    content = content.replace(regex, `showcase-bg-class="${u.bgClass}"`);
    fs.writeFileSync(u.file, content, 'utf8');
    console.log(path.basename(u.file), 'updated with', u.bgClass);
  } else {
    console.log(path.basename(u.file), 'pattern not found!');
  }
}
