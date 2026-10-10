const fs = require('fs');

const products = [
  { name: '1. Ecoclip (690 & 1000)', file: 'useEcoclipProduct.ts' },
  { name: '2. Ecosnap', file: 'useEcosnapProduct.ts' },
  { name: '3. Ecospan (750 & 1000)', file: 'useEcospanProduct.ts' },
  { name: '4. Ecotrim (1060)', file: 'useEcotrimProduct.ts' },
  { name: '5. Econine', file: 'useEconineProduct.ts' },
  { name: '6. Gelombang Bulat', file: 'useGelombangBulatProduct.ts' },
  { name: '7. KR 3760', file: 'useKr3Product.ts' },
  { name: '8. KR 5750', file: 'useKr5Product.ts' },
  { name: '9. Trimlock', file: 'useTrimlockProduct.ts' },
  { name: '10. KR 9680', file: 'useKr9Product.ts' },
  { name: '11. KR 10760', file: 'useKr10Product.ts' },
  { name: '12. KR 12930', file: 'useKr12Product.ts' },
  { name: '13. Atap Lengkung', file: 'useAtapLengkungProduct.ts' },
  { name: '14. Lengkung Flora', file: 'useLengkungFloraProduct.ts' },
  { name: '15. uPVC KENCANA', file: 'useUpvcProduct.ts' },
  { name: '16. Airclad', file: 'useAircladProduct.ts' }
];

for (const p of products) {
  const content = fs.readFileSync('composables/' + p.file, 'utf8');
  console.log('\n=== ' + p.name + ' (' + p.file + ') ===');
  const match = content.match(/showcaseItems: RoofingShowcaseItem\[\] = \[(.*?)\]/s);
  if (match) {
    const rawItems = match[1];
    // Find all objects inside
    const objRegex = /\{([^{}]+)\}/g;
    let m;
    let idx = 1;
    while ((m = objRegex.exec(rawItems)) !== null) {
      const block = m[1];
      const title = (block.match(/title:\s*['"]([^'"]+)['"]/) || [])[1];
      const img = (block.match(/image:\s*['"]([^'"]+)['"]/) || [])[1];
      const badge = (block.match(/badge:\s*['"]([^'"]+)['"]/) || [])[1];
      const desc = (block.match(/description:\s*['"]([^'"]+)['"]/) || [])[1];
      console.log(`  Card ${idx++}: [Title: ${title}]`);
      console.log(`          Img: ${img}`);
      if (badge) console.log(`          Badge: ${badge}`);
      if (desc) console.log(`          Desc: ${desc.slice(0, 50)}...`);
    }
  } else {
    console.log('  NO showcaseItems found!');
  }
}

