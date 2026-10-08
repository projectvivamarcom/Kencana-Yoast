import fs from 'fs';
import path from 'path';

const pagesDir = 'frontend/website/pages';
const compDir = 'frontend/website/components/product';

const allFiles = [
  ...fs.readdirSync(pagesDir).filter(f => f.startsWith('detail-produk') || f.startsWith('produk-sub-page')).map(f => path.join(pagesDir, f)),
  path.join(compDir, 'pendukung/BautProductPage.vue'),
  path.join(compDir, 'pendukung/InsulasiProductPage.vue'),
  path.join(compDir, 'pendukung/TalangProductPage.vue'),
  path.join(compDir, 'greenhouse/GreenhouseProductPage.vue'),
  path.join(compDir, 'pipa-galvanis/PipaGalvanisPage.vue')
];

allFiles.forEach(fp => {
  if (!fs.existsSync(fp)) return;
  const c = fs.readFileSync(fp, 'utf8');
  const mainM = c.match(/<main[^>]*class=["']([^"']+)["']/);
  const tbM = c.match(/<(ProductTechnicalBanner|RoofingTechnicalBanner|LouvreTechnicalBanner|PintuTechnicalBanner|EcoclipTechnicalBanner|GreenhouseTechnicalBanner|ParaParaTechnicalBanner)/);
  const fn = path.basename(fp);
  console.log(fn.padEnd(58) + ' | TB: ' + (tbM ? tbM[1] : 'NONE').padEnd(25) + ' | main: ' + (mainM ? mainM[1] : 'NONE'));
});
