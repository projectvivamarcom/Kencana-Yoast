const fs = require('fs');
let s = fs.readFileSync('frontend/website/composables/useUpvcProduct.ts', 'utf8');
s = s.replace(
  /id:\s*'biru-doff'[\s\S]*?description:\s*'Biru Doff Sejuk Estetik'/,
  `id: 'biru',
      name: 'Biru',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-biru-doff.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-biru-300x216.png',
      description: 'Biru Sejuk Estetik'`
);
fs.writeFileSync('frontend/website/composables/useUpvcProduct.ts', s, 'utf8');
console.log('Updated useUpvcProduct.ts successfully');

