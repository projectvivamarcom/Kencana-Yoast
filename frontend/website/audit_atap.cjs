const fs = require('fs');
const path = require('path');

const transContent = fs.readFileSync('utils/productTranslations.ts', 'utf8');

const dictKeys = new Set();
const mapMatches = transContent.matchAll(/'([^'\n]+)':/g);
for (const m of mapMatches) {
  dictKeys.add(m[1].toLowerCase().trim());
}

const composables = [
  'useAircladProduct.ts',
  'useAtapLengkungProduct.ts',
  'useEcosnapProduct.ts',
  'useKr10Product.ts',
  'useKr12Product.ts',
  'useKr9Product.ts',
  'useLengkungFloraProduct.ts',
  'useTrimlockProduct.ts',
  'useEcoclipProduct.ts',
  'useEconineProduct.ts',
  'useEcospanProduct.ts',
  'useEcotrimProduct.ts',
  'useGelombangBulatProduct.ts',
  'useKr3Product.ts',
  'useKr5Product.ts',
  'useUpvcProduct.ts',
  'useNokAtapStandartProduct.ts',
  'useNokGentengProduct.ts',
  'useNokSpcProduct.ts',
  'useTurbinVentilatorProduct.ts',
  'useKanalCProduct.ts',
  'useRengProduct.ts',
  'useShadowLineProduct.ts',
  'useGentengCakraProduct.ts',
  'useGentengKlasikProduct.ts',
  'useGentengRockyProduct.ts',
  'useGentengToraToraProduct.ts',
  'useNokAtapLengkungProduct.ts',
  'useNokBulatProduct.ts',
  'useNokCroppingProduct.ts'
];

const allUntranslated = {};

composables.forEach(c => {
  const content = fs.readFileSync(path.join('composables', c), 'utf8');
  allUntranslated[c] = [];

  const check = (type, text) => {
    if (!text) return;
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (!dictKeys.has(clean.toLowerCase())) {
      allUntranslated[c].push({ type, text: clean });
    }
  };

  // introHeading
  const hMatch = content.match(/introHeading:\s*['"`]([^'"`]+)['"`]/);
  if (hMatch) check('introHeading', hMatch[1]);

  // introDescription
  const dMatch = content.match(/introDescription:\s*['"`]([^'"`]+)['"`]/);
  if (dMatch) check('introDescription', dMatch[1]);

  // technicalBannerText
  const bMatch = content.match(/technicalBannerText:\s*['"`]([^'"`]+)['"`]/);
  if (bMatch) check('technicalBannerText', bMatch[1]);

  // showcaseItems titles
  const showcaseMatches = content.matchAll(/title:\s*['"`]([^'"`]+)['"`]/g);
  for (const m of showcaseMatches) {
    check('title', m[1]);
  }

  // description in features/accessories
  const descMatches = content.matchAll(/description:\s*['"`]([^'"`]+)['"`]/g);
  for (const m of descMatches) {
    check('description', m[1]);
  }

  // aplikasi in typesList
  const appMatches = content.matchAll(/aplikasi:\s*['"`]([^'"`]+)['"`]/g);
  for (const m of appMatches) {
    check('aplikasi', m[1]);
  }
});

let total = 0;
for (const [file, items] of Object.entries(allUntranslated)) {
  if (items.length > 0) {
    console.log(`\n=== ${file} (${items.length} untranslated) ===`);
    items.forEach(it => {
      total++;
      console.log(`  [${it.type}] ${it.text}`);
    });
  }
}
console.log('\nTOTAL UNTRANSLATED ITEMS ACROSS ATAP COMPOSABLES:', total);
