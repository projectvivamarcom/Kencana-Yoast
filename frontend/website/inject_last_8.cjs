const fs = require('fs');

const targetFile = 'utils/productTranslations.ts';
let content = fs.readFileSync(targetFile, 'utf8');

const LAST_8_MAP = {
  "airclad berfungsi sebagai lapisan pelindung dinding bangunan dari berbagai elemen eksternal seperti cuaca buruk (hujan, panas, angin), polusi, dan kerusakan fisik. mampu mengubah tampilan bangunan secara keseluruhan dan memberikan nilai estetika yang tinggi pada fasad modern.":
    "Airclad serves as a protective exterior building wall layer shielding against severe weather (rain, heat, wind), environmental pollution, and physical impacts. Transforms the overall building envelope while delivering prestigious architectural aesthetics.",

  "model atap yang bisa dilengkung, menyesuaikan dengan bentuk atap atau kanopi melengkung. dilengkapi alur pengaman sehingga aman dari kebocoran saat dipasang walaupun produk sudah dilengkungkan secara crimping di pabrik.":
    "Curved roofing model custom-formed to follow barrel vault and curved canopy geometries. Features integrated capillary safety grooves ensuring 100% leak-free performance even after factory crimp-curving.",

  "ecosnap dirancang dengan profil gelombang sayap inovatif yang berfungsi sebagai pengait presisi ke fixing snap dan lembaran atap berikutnya. dengan lebar kompak tidak sampai setengah meter (445 mm), atap ini sangat praktis dan cepat dipasang. sistem fixing snap tersembunyi memastikan permukaan luar bebas dari lubang sekrup, menghasilkan tampilan garis vertikal modern yang rapi sekaligus perlindungan 100% anti-bocor.":
    "Ecosnap is designed with an innovative standing seam rib that hooks with precision into fixing snap brackets and adjacent sheets. With a compact width under half a meter (445 mm), installation is fast and practical. Concealed snap fixing ensures external surfaces are completely free from screw holes, delivering sleek vertical architectural lines and 100% leak-proof reliability.",

  "atap 10 gelombang (kr10) ini sesuai untuk bangunan dengan bentangan lebar dan sudut kemiringan landai. atap kr9, kr10, dan kr12 dapat dipesan sesuai kebutuhan ukuran proyek sehingga lebih hemat material dan cepat dalam pemasangan. dilengkapi alur pengaman yang menjadikan produk ini aman dari kebocoran.":
    "The 10-wave roof (KR10) is engineered for wide-span buildings and low-pitch slopes. KR9, KR10, and KR12 can be ordered custom-cut to project length specifications for maximum material savings and fast assembly. Equipped with capillary grooves for verified leak protection.",

  "dirancang sebagai solusi atap baja ringan tahan karat dengan profil dua belas gelombang yang membantu mengoptimalkan aliran air hujan melalui jalur yang lebih efektif. memberikan perlindungan optimal dengan performa atap yang andal.":
    "Engineered as a rust-resistant lightweight steel roof solution with 12 dense ribs optimizing rainwater drainage through highly effective channels. Delivers dependable weather protection and structural reliability.",

  "dirancang sebagai solusi atap baja ringan tahan karat dengan profil sembilan gelombang yang lebih rapat untuk membantu mengoptimalkan aliran air hujan. memberikan perlindungan lebih dengan karakter atap yang kuat dan tegas.":
    "Engineered as a rust-resistant lightweight steel roof solution with 9 densely spaced waves to optimize rainwater discharge. Provides superior weather defense with a bold, rigid profile aesthetic.",

  "menggabungkan fungsi perlindungan dan nilai estetika melalui atap baja ringan berbentuk lengkung. desain kelopak yang khas memberikan karakter visual yang elegan sekaligus memperkaya tampilan arsitektur bangunan.":
    "Combines functional weather protection and aesthetic charm via curved lightweight steel roofing. Its distinctive floral petal motif imparts elegant visual character while enriching architectural facade design."
};

const LAST_TITLE = {
  "sambungan overlap rapat & anti-bocor": "Watertight & Anti-Leak Overlap Seam"
};

function inject(code, dictName, entries) {
  const marker = `export const ${dictName}: ProductTextMap = {`;
  const idx = code.indexOf(marker);
  const endIdx = code.indexOf('}', idx);
  const additions = [];
  for (const [k, v] of Object.entries(entries)) {
    const escapedKey = k.replace(/'/g, "\\'");
    const escapedVal = v.replace(/'/g, "\\'");
    additions.push(`  '${escapedKey}':\n    '${escapedVal}'`);
  }
  return code.slice(0, endIdx) + ',\n' + additions.join(',\n') + '\n' + code.slice(endIdx);
}

content = inject(content, 'INTRO_DESCRIPTIONS_EN', LAST_8_MAP);
content = inject(content, 'FEATURE_TITLES_EN', LAST_TITLE);

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Successfully injected last 8 translations!');
