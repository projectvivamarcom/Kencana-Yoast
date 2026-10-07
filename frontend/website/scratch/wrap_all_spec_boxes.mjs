import fs from 'fs';
import path from 'path';

const pagesDir = 'c:/Kencana-Yoast/frontend/website/pages';
const files = [
  'detail-produk-roofingwailing-atap-ecolip.vue',
  'detail-produk-roofing-wailing-atap-ecosnap.vue',
  'detail-produk-roofingwailing-atap-ecospan-7501000.vue',
  'detail-produk-roofingwailing-atap-ecotrim-1060.vue',
  'detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930.vue',
  'detail-produk-roofing-wailing-atap-kr10-760.vue',
  'detail-produk-roofing-wailing-atap-kr12-930.vue',
  'detail-produk-roofing-wailing-atap-atap-lengkung.vue',
  'detail-produk-roofing-wailing-atap-lengkung-flora.vue',
  'detail-produk-roofingwailing-atap-upvc.vue',
  'detail-produk-roofing-wailing-atap-airclad.vue',
  'detail-produk-roofingwailing-atap-kr5-750.vue',
  'detail-produk-roofingwailing-atap-kr3-760.vue',
  'detail-produk-roofingwailing-atap-gelombang-bulat.vue',
  'detail-produk-roofingwailing-atap-econine.vue'
];

for (const file of files) {
  const filePath = path.join(pagesDir, file);
  if (!fs.existsSync(filePath)) {
    console.log('Not found:', file);
    continue;
  }
  let content = fs.readFileSync(filePath, 'utf8');

  // Check if already wrapped
  if (content.includes('Unified Specifications & Features Card Box')) {
    console.log('Already wrapped:', file);
    continue;
  }

  // Handle ecolip with EcoclipSpecifications / EcoclipFeatures
  if (file.includes('ecolip')) {
    const target = /(<main class="max-w-\[1280px\] mx-auto px-4 sm:px-6 lg:px-12 py-6">)([\s\S]*?)(<EcoclipSpecifications[\s\S]*?<EcoclipFeatures[\s\S]*?\/>)/;
    if (target.test(content)) {
      content = content.replace(target, (match, p1, p2, p3) => {
        return `<main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        ${p3}
      </div>`;
      });
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Wrapped successfully:', file);
      continue;
    }
  }

  // Handle RoofingSpecifications / RoofingFeatures
  const targetRegex = /(<main class="max-w-\[1280px\] mx-auto px-4 sm:px-6 lg:px-12 py-6">)([\s\S]*?)(<RoofingSpecifications[\s\S]*?<RoofingFeatures[\s\S]*?\/>)/;
  if (targetRegex.test(content)) {
    content = content.replace(targetRegex, (match, p1, p2, p3) => {
      return `<main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        ${p3}
      </div>`;
    });
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Wrapped successfully:', file);
  } else {
    console.log('Regex did not match for:', file);
  }
}

