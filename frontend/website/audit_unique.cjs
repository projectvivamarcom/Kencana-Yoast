const fs = require('fs');
const path = require('path');

const transContent = fs.readFileSync('utils/productTranslations.ts', 'utf8');
const dictKeys = new Set();
for (const m of transContent.matchAll(/'([^'\n]+)':/g)) {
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

const uniqueStrings = new Map();

composables.forEach(c => {
  const content = fs.readFileSync(path.join('composables', c), 'utf8');
  
  const check = (type, text) => {
    if (!text) return;
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean || clean.length < 3) return;
    if (dictKeys.has(clean.toLowerCase())) return;
    
    // ignore numbers or simple codes like 'KR-5-750' or URLs
    if (/^[0-9\.\-\s\/x]+$/.test(clean)) return;
    if (clean.startsWith('http') || clean.startsWith('/') || clean.startsWith('assets')) return;
    
    if (!uniqueStrings.has(clean.toLowerCase())) {
      uniqueStrings.set(clean.toLowerCase(), { type, original: clean });
    }
  };

  const hMatch = content.match(/introHeading:\s*['"`]([^'"`]+)['"`]/);
  if (hMatch) check('introHeading', hMatch[1]);

  const dMatch = content.match(/introDescription:\s*['"`]([^'"`]+)['"`]/);
  if (dMatch) check('introDescription', dMatch[1]);

  const bMatch = content.match(/technicalBannerText:\s*['"`]([^'"`]+)['"`]/);
  if (bMatch) check('technicalBannerText', bMatch[1]);

  for (const m of content.matchAll(/title:\s*['"`]([^'"`]+)['"`]/g)) check('title', m[1]);
  for (const m of content.matchAll(/subtitle:\s*['"`]([^'"`]+)['"`]/g)) check('subtitle', m[1]);
  for (const m of content.matchAll(/description:\s*['"`]([^'"`]+)['"`]/g)) check('description', m[1]);
  for (const m of content.matchAll(/aplikasi:\s*['"`]([^'"`]+)['"`]/g)) check('aplikasi', m[1]);
  for (const m of content.matchAll(/label:\s*['"`]([^'"`]+)['"`]/g)) check('label', m[1]);
  for (const m of content.matchAll(/value:\s*['"`]([^'"`]+)['"`]/g)) check('value', m[1]);
  for (const m of content.matchAll(/sublabel:\s*['"`]([^'"`]+)['"`]/g)) check('sublabel', m[1]);
});

console.log('Unique untranslated strings count:', uniqueStrings.size);
const byType = {};
for (const [k, v] of uniqueStrings) {
  byType[v.type] = (byType[v.type] || 0) + 1;
}
console.log('By type:', byType);

fs.writeFileSync('audit_output.json', JSON.stringify(Array.from(uniqueStrings.values()), null, 2));
console.log('Saved to audit_output.json');
