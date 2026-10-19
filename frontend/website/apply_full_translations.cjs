const fs = require('fs');
const path = require('path');

const headingsMap = require('./headings_map.json');
const bannersMap = require('./banners_map.json');
const descriptionsMap = require('./descriptions_map.json');
const patch = require('./generated_patch.json');
const extraFeatureDescs = require('./extra_feature_descs.json');

const targetFile = 'utils/productTranslations.ts';
let content = fs.readFileSync(targetFile, 'utf8');

// Combine feature titles
const allFeatureTitles = Object.assign({}, patch.titles);

// Combine feature descriptions
const allFeatureDescs = Object.assign({}, patch.featureDescs, extraFeatureDescs);

// Extra values
const allValues = Object.assign({}, patch.values, {
  "klip pengunci tanpa melubangi atap": "Concealed locking clip without roof piercing",
  "mata bor self-drilling": "Self-Drilling Point",
  "ruspert anti karat ber-ring epdm": "Tropical Anti-Corrosion Ruspert with EPDM Washer",
  "pengikatan klip strap ke gording": "Strap clip fastening to purlins",
  "jahit overlap sambungan rusuk": "Rib overlap lap stitching",
  "upvc matching color cap": "uPVC Matching Color Cap",
  "natural stone granules": "Natural Stone Granules",
  "baja high tensile zinium": "High Tensile Zinium Steel",
  "baja galvanis zinium g550": "High Tensile Zinium Steel G550",
  "pengunci sambungan interlock": "Interlock Seam Locking",
  "ruspert anti karat tropis": "Tropical Anti-Corrosion Ruspert",
  "wafer head pipih rata": "Flat Wafer Head",
  "rata sempurna & kuat cengkeram": "Flush Alignment & High Grip Strength",
  "25 mm + 10 mm (lekukan ke atas)": "25 mm + 10 mm (Upward Flange)",
  "compound serat halus": "Fine Fiber Joint Compound",
  "perapian nat sambungan": "Joint Flush Seaming",
  "2 daun": "2 Vanes / Tiles",
  "nok cakra berpasir / color": "Stone-Coated / Color Coated Cakra Ridge Cap",
  "matching warna atap": "Matching Roof Color",
  "nok klasik berpasir / color": "Stone-Coated / Color Coated Classic Ridge Cap",
  "taburan pasir batu alam": "Natural Stone Granule Coating",
  "nok rocky berpasir / color": "Stone-Coated / Color Coated Rocky Ridge Cap",
  "matching warna pasir": "Matching Stone Color",
  "nok tora-tora berpasir / color": "Stone-Coated / Color Coated Tora-Tora Ridge Cap",
  "6 m, dan bisa custom": "6 m, and custom lengths available",
  "custom sesuai kebutuhan": "Custom Made to Order",
  "12 meter": "12 Meters",
  "6 meter": "6 Meters",
  "14 meter": "14 Meters",
  "4 meter": "4 Meters",
  "3 meter": "3 Meters",
  "4.00 meter": "4.00 Meters",
  "3.00 meter": "3.00 Meters",
  "6.00 meter": "6.00 Meters"
});

// Helper to append entries into an exported const dictionary in productTranslations.ts
function injectIntoDict(code, dictName, newEntries) {
  const marker = `export const ${dictName}: ProductTextMap = {`;
  const idx = code.indexOf(marker);
  if (idx === -1) {
    console.error('Could not find ' + dictName);
    return code;
  }
  const endIdx = code.indexOf('}', idx);
  if (endIdx === -1) {
    console.error('Could not find closing brace for ' + dictName);
    return code;
  }

  const existingBlock = code.slice(idx, endIdx);
  const additions = [];
  for (const [k, v] of Object.entries(newEntries)) {
    const escapedKey = k.replace(/'/g, "\\'").replace(/\n/g, '\\n');
    const escapedVal = v.replace(/'/g, "\\'").replace(/\n/g, '\\n');
    if (!existingBlock.includes(`'${escapedKey}':`)) {
      additions.push(`  '${escapedKey}': '${escapedVal}'`);
    }
  }

  if (additions.length === 0) {
    console.log(`No new entries for ${dictName}`);
    return code;
  }

  console.log(`Adding ${additions.length} entries to ${dictName}`);
  const hasComma = existingBlock.trim().endsWith(',');
  const prefix = hasComma ? '\n' : ',\n';
  return code.slice(0, endIdx) + prefix + additions.join(',\n') + '\n' + code.slice(endIdx);
}

// 1. Inject into FEATURE_TITLES_EN
content = injectIntoDict(content, 'FEATURE_TITLES_EN', allFeatureTitles);

// 2. Inject into FEATURE_DESCS_EN
content = injectIntoDict(content, 'FEATURE_DESCS_EN', allFeatureDescs);

// 3. Inject into TECHNICAL_BANNERS_EN
content = injectIntoDict(content, 'TECHNICAL_BANNERS_EN', bannersMap);

// 4. Inject into INTRO_HEADINGS_EN
content = injectIntoDict(content, 'INTRO_HEADINGS_EN', headingsMap);

// 5. Inject into TYPE_APPLICATIONS_EN
content = injectIntoDict(content, 'TYPE_APPLICATIONS_EN', patch.apps);

// 6. Inject into SPEC_LABELS_EN
content = injectIntoDict(content, 'SPEC_LABELS_EN', patch.labels);

// 7. Inject into SPEC_VALUES_EN
content = injectIntoDict(content, 'SPEC_VALUES_EN', allValues);

// 8. Add INTRO_DESCRIPTIONS_EN if not present
if (!content.includes('export const INTRO_DESCRIPTIONS_EN:')) {
  console.log('Adding INTRO_DESCRIPTIONS_EN dictionary');
  const descEntries = Object.entries(descriptionsMap).map(([k, v]) => {
    const escapedKey = k.replace(/'/g, "\\'");
    const escapedVal = v.replace(/'/g, "\\'");
    return `  '${escapedKey}':\n    '${escapedVal}'`;
  }).join(',\n');

  const newDict = `\n// 6b. Intro Descriptions\nexport const INTRO_DESCRIPTIONS_EN: ProductTextMap = {\n${descEntries}\n}\n`;
  const insertBefore = 'export const SHOWCASE_ITEMS_EN:';
  content = content.replace(insertBefore, newDict + insertBefore);
}

// 9. Update translateProductText to check INTRO_DESCRIPTIONS_EN
if (!content.includes('if (INTRO_DESCRIPTIONS_EN[lower]) return INTRO_DESCRIPTIONS_EN[lower]')) {
  content = content.replace(
    'if (INTRO_HEADINGS_EN[lower]) return INTRO_HEADINGS_EN[lower]',
    'if (INTRO_HEADINGS_EN[lower]) return INTRO_HEADINGS_EN[lower]\n  if (INTRO_DESCRIPTIONS_EN[lower]) return INTRO_DESCRIPTIONS_EN[lower]'
  );
}

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully updated ' + targetFile);
