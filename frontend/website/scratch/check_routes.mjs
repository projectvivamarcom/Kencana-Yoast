const urls = [
  'http://localhost:3000/detail-produk-roofing-wailing-atap-trimlock',
  'http://localhost:3000/detail-produk-roofingwailing-atap-ecolip',
  'http://localhost:3000/detail-produk-roofing-wailing-atap-ecosnap',
  'http://localhost:3000/detail-produk-roofingwailing-atap-ecospan-7501000',
  'http://localhost:3000/detail-produk-roofingwailing-atap-ecotrim-1060',
  'http://localhost:3000/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930',
  'http://localhost:3000/detail-produk-roofing-wailing-atap-kr10-760',
  'http://localhost:3000/detail-produk-roofing-wailing-atap-kr12-930',
  'http://localhost:3000/detail-produk-roofing-wailing-atap-atap-lengkung',
  'http://localhost:3000/detail-produk-roofing-wailing-atap-lengkung-flora',
  'http://localhost:3000/detail-produk-roofingwailing-atap-upvc',
  'http://localhost:3000/detail-produk-roofing-wailing-atap-airclad'
];

async function checkAll() {
  for (const u of urls) {
    try {
      const res = await fetch(u);
      const text = await res.text();
      const hasStickyNav = text.includes('Navigasi Sub Produk');
      const hasSpecs = text.includes('id="Spesifikasi"');
      console.log(`[${res.status}] ${u.split('/').pop()} | stickyNav: ${hasStickyNav} | specs: ${hasSpecs}`);
    } catch (e) {
      console.error(`FAILED ${u}:`, e.message);
    }
  }
}

checkAll();

