const routes = [
  // 1. Dekoratif
  '/produk-sub-page-dekoratif-ceilling',
  '/produk-sub-page-dekoratif-louvre',
  '/detail-produk-dekoratif-pintu-ruangan',
  '/produk-sub-page-dekoratif-pintu-km',
  '/detail-produk-dekoratif-para-para',
  // 2. Roofing & Walling
  '/detail-produk-roofing-wailing-atap-trimlock',
  '/detail-produk-roofingwailing-atap-ecolip',
  '/detail-produk-roofing-wailing-atap-ecosnap',
  '/detail-produk-roofingwailing-atap-ecospan-7501000',
  '/detail-produk-roofing-wailing-genteng-genteng-cakra',
  // 3. Struktural
  '/detail-produk-struktural-rangka-atap-kanal-c',
  '/detail-produk-struktural-rangka-atap-reng',
  '/detail-produk-struktural-baja-berat-cnp-baja-hitam',
  '/detail-produk-struktural-pipa-galvanis',
  '/detail-produk-struktural-green-house-spring-clip',
  // 4. Pendukung
  '/detail-produk-pendukung-baut',
  '/detail-produk-pendukung-bubble-insulation',
  '/detail-produk-pendukung-talang',
  // 5. Dynamic Slug
  '/produk/preview'
];

async function checkAll() {
  console.log(`Auditing ${routes.length} key product pages across all categories...\n`);
  let passed = 0;
  for (const r of routes) {
    const url = `http://localhost:3000${r}`;
    try {
      const res = await fetch(url);
      const text = await res.text();
      const has1280 = text.includes('max-w-[1280px]');
      const hasPrefoot = text.includes('prefoot.png');
      const hasSticky = text.includes('Navigasi Sub Produk') || text.includes('ProductStickyNav') || text.includes('Spesifikasi');
      const statusOk = res.status === 200;

      if (statusOk && has1280) {
        passed++;
        console.log(`✔ [${res.status}] ${r} | 1280px: YES | prefoot: ${hasPrefoot ? 'YES' : 'NO'} | sticky/nav: ${hasSticky ? 'YES' : 'NO'}`);
      } else {
        console.log(`✖ [${res.status}] ${r} | 1280px: ${has1280} | prefoot: ${hasPrefoot}`);
      }
    } catch (e) {
      console.error(`FAILED ${r}:`, e.message);
    }
  }
  console.log(`\nAudit result: ${passed}/${routes.length} pages verified matching standard!`);
}

checkAll();
