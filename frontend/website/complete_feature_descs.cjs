const fs = require('fs');

const fds = require('./untrans_feature_descs.json');
const patch = require('./generated_patch.json');
const mapped = new Set(Object.keys(patch.featureDescs));
const unmapped = fds.filter(f => !mapped.has(f.toLowerCase().trim()));

console.log('Unmapped featureDescs total:', unmapped.length);

const EXTRA_FEATURE_DESCS = {};

unmapped.forEach(text => {
  const clean = text.replace(/\s+/g, ' ').trim();
  const lower = clean.toLowerCase();

  if (lower.includes('baut sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording tanpa merusak lembaran')) {
    EXTRA_FEATURE_DESCS[lower] = "Sharp-threaded SDS screws with EPDM washers to fasten tightly to purlins without damaging sheets.";
  } else if (lower.includes('peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu ruangan serta meredam suara hujan')) {
    EXTRA_FEATURE_DESCS[lower] = "Double-sided aluminium bubble foil insulation to maintain comfortable indoor temperature and dampen rain noise.";
  } else if (lower.includes('sekrup sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording tanpa merusak lembaran')) {
    EXTRA_FEATURE_DESCS[lower] = "Sharp-threaded SDS screws with EPDM washers to fasten tightly to purlins without damaging sheets.";
  } else if (lower.includes('sekrup sds berderat tajam dengan washer epdm untuk mengikat kencang pada rangka kanopi tanpa rembesan air')) {
    EXTRA_FEATURE_DESCS[lower] = "Sharp-threaded SDS screws with EPDM washers to fasten tightly to canopy frames without water seepage.";
  } else if (lower.includes('pemasangan cepat, mudah dan efisien')) {
    EXTRA_FEATURE_DESCS[lower] = "Fast, easy, and efficient modular installation.";
  } else if (lower.includes('sekrup pengebor mandiri bersertifikasi dengan lapisan anti karat ruspert untuk mengikat klip trimlock')) {
    EXTRA_FEATURE_DESCS[lower] = "Certified self-drilling screws with Ruspert anti-corrosion coating to secure Trimlock clips to purlins.";
  } else if (lower.includes('peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan pabrik')) {
    EXTRA_FEATURE_DESCS[lower] = "Double-sided aluminium bubble foil insulation to maintain cool factory room temperature and dampen rain noise.";
  } else if (lower.includes('sistem penjepitan dari bahan baja')) {
    EXTRA_FEATURE_DESCS[lower] = "High-tensile steel clamping system.";
  } else if (lower.includes('self drilling screw (sds), juga disebut sekrup tek')) {
    EXTRA_FEATURE_DESCS[lower] = "Self Drilling Screw (SDS), also called TEK screw, engineered for quick, firm sheet metal fastening.";
  } else if (lower.includes('baut yang memiliki kepala datar dengan permukaan sedikit melebar')) {
    EXTRA_FEATURE_DESCS[lower] = "Flat-head bolt with a wide surface designed to fasten sheet metal, roofing, and framing tightly.";
  } else if (lower.includes('menyediakan daya cengkram lebih kuat serta tampilan rapi dan modern')) {
    EXTRA_FEATURE_DESCS[lower] = "Provides stronger grip strength as well as a neat, modern visual appearance.";
  } else if (lower.includes('memudahkan instalasi dan menghemat waktu serta biaya tenaga kerja')) {
    EXTRA_FEATURE_DESCS[lower] = "Simplifies installation, saving labor time and construction costs.";
  } else if (lower.includes('baut sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording rangka atap tanpa merusak lembaran')) {
    EXTRA_FEATURE_DESCS[lower] = "Sharp-threaded SDS screws with EPDM washers for secure purlin fastening without damaging sheets.";
  } else if (lower.includes('produk dapat melengkung (tanpa proses crimping) dengan minimal panjang 10 meter')) {
    EXTRA_FEATURE_DESCS[lower] = "Product can naturally curve (without crimping) with a minimum length of 10 meters.";
  } else if (lower.includes('sekrup pengebor mandiri bersertifikat dilengkapi washer ring karet sintetis epdm elastis')) {
    EXTRA_FEATURE_DESCS[lower] = "Certified self-drilling screws with elastic EPDM synthetic rubber washers resisting tropical weather to prevent leaks.";
  } else if (lower.includes('baut jahit pengikat antar rusuk tumpangan (overlapping) samping untuk mencegah perenggangan')) {
    EXTRA_FEATURE_DESCS[lower] = "Stitching screws that secure lateral rib overlaps, preventing seam separation caused by wind vibrations.";
  } else if (lower.includes('peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gudang/pabrik serta meredam suara hujan deras')) {
    EXTRA_FEATURE_DESCS[lower] = "Double-sided aluminium bubble foil insulation to keep warehouses cool and dampen heavy rain noise.";
  } else if (lower.includes('terdapat profil pengunci pada bibir overlapping')) {
    EXTRA_FEATURE_DESCS[lower] = "Features an integrated locking rib on the overlapping seam.";
  } else if (lower.includes('baut sds berkualitas tinggi berpelapis anti karat dilengkapi washer epdm elastis anti bocor')) {
    EXTRA_FEATURE_DESCS[lower] = "High-grade anti-corrosion SDS screws with elastic EPDM washers to fasten rib crests to framing purlins.";
  } else if (lower.includes('peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gedung/pabrik')) {
    EXTRA_FEATURE_DESCS[lower] = "Double-sided aluminium bubble foil insulation to maintain cool building temperatures and muffle rain noise.";
  } else if (lower.includes('memiliki design gelombang yang elegan dan terkesan halus')) {
    EXTRA_FEATURE_DESCS[lower] = "Features an elegant, smoothly contoured wave design.";
  } else if (lower.includes('teruji aman terhadap beban hisap angin badai dan kondisi cuaca ekstrem')) {
    EXTRA_FEATURE_DESCS[lower] = "Tested safe against storm suction loads and extreme weather conditions.";
  } else if (lower.includes('baut sds berderat tajam dengan washer karet sintetis epdm elastis untuk mengikat puncak gelombang ke reng')) {
    EXTRA_FEATURE_DESCS[lower] = "Sharp-threaded SDS screws with elastic EPDM washers to fasten wave crests to battens without leakage.";
  } else if (lower.includes('sekrup sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording rangka atap tanpa rembesan')) {
    EXTRA_FEATURE_DESCS[lower] = "Sharp-threaded SDS screws with EPDM washers to securely fasten to purlins without seepage.";
  } else if (lower.includes('peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu gudang/pabrik')) {
    EXTRA_FEATURE_DESCS[lower] = "Double-sided aluminium bubble foil insulation to keep warehouse/factory temperatures comfortable and reduce rain noise.";
  } else if (lower.includes('putih doff penolak panas maksimal')) {
    EXTRA_FEATURE_DESCS[lower] = "Matte White for Maximum Solar Heat Rejection";
  } else if (lower.includes('biru doff sejuk estetik')) {
    EXTRA_FEATURE_DESCS[lower] = "Matte Blue for Aesthetic Cool Comfort";
  } else if (lower.includes('mudah dipasangan dan ramah lingkungan')) {
    EXTRA_FEATURE_DESCS[lower] = "Easy to install and environmentally friendly.";
  } else if (lower.includes('meredam panas sinar matahari menjaga ruangan tetap sejuk')) {
    EXTRA_FEATURE_DESCS[lower] = "Reflects solar heat, keeping indoor spaces cool.";
  } else if (lower.includes('memberikan ketahanan tinggi terhadap kebocoran air hujan')) {
    EXTRA_FEATURE_DESCS[lower] = "Provides high resistance against rainwater leakage.";
  } else if (lower.includes('mampu menahan debit air hujan lebat secara optimal')) {
    EXTRA_FEATURE_DESCS[lower] = "Optimally accommodates heavy torrential rainfall runoff.";
  } else if (lower.includes('sekrup pengencang khusus lembaran upvc dilengkapi seal cap karet kedap air')) {
    EXTRA_FEATURE_DESCS[lower] = "Special fastener screws for uPVC sheets with watertight rubber seal caps to prevent leakage.";
  } else if (lower.includes('atap upvc twin-wall dinding ganda berongga kencana')) {
    EXTRA_FEATURE_DESCS[lower] = "KENCANA twin-wall hollow uPVC roof with superior thermal and acoustic insulation.";
  } else if (lower.includes('dibuat dari baja ringan bj. las g550 dengan kekuatan tarik minimal 550 mpa')) {
    EXTRA_FEATURE_DESCS[lower] = "Fabricated from high-tensile steel G550 (min 550 MPa yield strength) for extra load and impact resistance.";
  } else if (lower.includes('bobot yang ringan memudahkan pemasangan serta mengurangi beban pada struktur rangka atap')) {
    EXTRA_FEATURE_DESCS[lower] = "Lightweight structure facilitates easy assembly and reduces roof framing dead load.";
  } else if (lower.includes('diproduksi dengan teknologi modern untuk hasil yang presisi, rapi')) {
    EXTRA_FEATURE_DESCS[lower] = "Manufactured with advanced technology for high precision and clean, plumb results.";
  } else if (lower.includes('dirancang untuk menghadapi panas terik, hujan deras, dan kelembapan tinggi')) {
    EXTRA_FEATURE_DESCS[lower] = "Engineered to withstand intense tropical sun, torrential rains, and high humidity without degrading.";
  } else if (lower.includes('menambah kesan elegan pada atap rumah anda')) {
    EXTRA_FEATURE_DESCS[lower] = "Adds an elegant, sophisticated touch to your residential roof facade.";
  } else if (lower.includes('dilengkapi dengan pelapis aluminium seng yang melindungi dari korosi')) {
    EXTRA_FEATURE_DESCS[lower] = "Equipped with aluminum-zinc protective coating providing multi-decade corrosion defense.";
  } else if (lower.includes('profil atap gelombang simetris 5 gelombang kokoh berstandar sni')) {
    EXTRA_FEATURE_DESCS[lower] = "Sturdy 5-wave symmetrical corrugated roof profile certified to SNI standards.";
  } else if (lower.includes('sekrup pengunci nok pada gelombang atap dengan washer karet epdm')) {
    EXTRA_FEATURE_DESCS[lower] = "Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers preventing leaks.";
  } else if (lower.includes('genteng metal klasik yang sangat serasi dipadukan dengan nok genteng kencana')) {
    EXTRA_FEATURE_DESCS[lower] = "Classic metal roof tiles matching seamlessly with KENCANA metal tile ridge caps.";
  } else if (lower.includes('genteng metal berpasir alami yang cocok menggunakan nok genteng varian rocky')) {
    EXTRA_FEATURE_DESCS[lower] = "Natural stone-coated metal tiles perfectly paired with Rocky stone-coated ridge caps.";
  } else if (lower.includes('menutup celah di puncak atap genteng metal')) {
    EXTRA_FEATURE_DESCS[lower] = "Seals gaps at metal tile roof ridges against wind rain and dust.";
  } else if (lower.includes('menutup celah di puncak atap secara presisi')) {
    EXTRA_FEATURE_DESCS[lower] = "Precisely seals gaps at roof ridges, protecting structures from dust, rain, and pests.";
  } else if (lower.includes('menutup celah di puncak atap melengkung')) {
    EXTRA_FEATURE_DESCS[lower] = "Seals gaps at curved roof ridges without manual bending on site.";
  } else if (lower.includes('genteng metal klasik yang sangat serasi dipadukan dengan nok bulat melengkung')) {
    EXTRA_FEATURE_DESCS[lower] = "Classic metal roof tiles matching beautifully with curved round ridge caps.";
  } else if (lower.includes('genteng metal berpasir alami yang cocok menggunakan nok bulat varian rocky')) {
    EXTRA_FEATURE_DESCS[lower] = "Natural stone-coated metal tiles paired with Rocky round ridge caps.";
  } else if (lower.includes('baut pengunci nok pada gelombang atap dengan washer karet epdm elastis tahan panas')) {
    EXTRA_FEATURE_DESCS[lower] = "Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers.";
  } else if (lower.includes('sekrup pengunci nok pada gelombang atap dengan washer karet epdm elastis tahan panas dan anti bocor')) {
    EXTRA_FEATURE_DESCS[lower] = "Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers, 100% leak-proof.";
  } else if (lower.includes('komponen pelindung sisi pinggir dan perbatasan antara dinding dengan ujung nok cropping')) {
    EXTRA_FEATURE_DESCS[lower] = "Protective flashing for perimeter roof edges and wall-to-cropping ridge transitions.";
  } else if (lower.includes('profil atap gelombang simetris lebar 1000 mm yang sangat cocok dipadukan dengan nok cropping')) {
    EXTRA_FEATURE_DESCS[lower] = "1000 mm wide symmetrical corrugated roof profile perfectly paired with Cropping Ridge Caps.";
  } else if (lower.includes('lembaran atap gelombang yang diproses lengkung presisi pabrik')) {
    EXTRA_FEATURE_DESCS[lower] = "Corrugated roof sheets factory crimp-curved with high dimensional precision.";
  } else if (lower.includes('berputar otomatis 24 jam memanfaatkan angin')) {
    EXTRA_FEATURE_DESCS[lower] = "Rotates automatically 24 hours driven by ambient wind breeze, reducing electricity bills.";
  } else if (lower.includes('mengeluarkan udara panas, pengap, dan asap')) {
    EXTRA_FEATURE_DESCS[lower] = "Exhausts hot, humid air, dust, and smoke from inside buildings efficiently.";
  } else if (lower.includes('sudu aluminium berkualitas tinggi tahan cuaca')) {
    EXTRA_FEATURE_DESCS[lower] = "High-quality weather-resistant aluminum vanes with durable precision bearings.";
  } else if (lower.includes('kinerja optimal dan bebas perawatan')) {
    EXTRA_FEATURE_DESCS[lower] = "Optimal ventilation performance with zero maintenance requirements.";
  } else if (lower.includes('meningkatkan estetika dan kesan modern pada atap bangunan')) {
    EXTRA_FEATURE_DESCS[lower] = "Enhances modern exterior aesthetics on factory and warehouse roofs.";
  } else if (lower.includes('tahan terhadap karat sehingga cocok untuk berbagai kondisi cuaca')) {
    EXTRA_FEATURE_DESCS[lower] = "Rust-proof aluminum construction suitable for diverse climatic conditions.";
  } else if (lower.includes('plat cerobong dasar khusus yang dibentuk sesuai gelombang atap')) {
    EXTRA_FEATURE_DESCS[lower] = "Custom base chimney flashing plate formed to match roof corrugation for leak-free mounting.";
  } else if (lower.includes('ventilator alami atap kencana penyejuk ruangan bebas listrik')) {
    EXTRA_FEATURE_DESCS[lower] = "KENCANA natural roof turbine ventilator cooling rooms with zero electrical power.";
  } else if (lower.includes('profil c kencana yang diperkuat rusuk pengaku emboss')) {
    EXTRA_FEATURE_DESCS[lower] = "KENCANA C-profile reinforced with embossed stiffeners for maximum structural rigidity.";
  } else if (lower.includes('lapisan zinium az 100 melindungi dari karat dan korosi')) {
    EXTRA_FEATURE_DESCS[lower] = "Zinium AZ 100 coating protects steel against corrosion and rust for decades.";
  } else if (lower.includes('pabrikasi dengan ketebalan presisi terstandarisasi sni')) {
    EXTRA_FEATURE_DESCS[lower] = "Fabricated with certified, uniform thickness conforming strictly to SNI standards.";
  } else if (lower.includes('kekuatan tarik tinggi g.550 mampu menahan beban struktur')) {
    EXTRA_FEATURE_DESCS[lower] = "High tensile strength G550 (550 MPa) withstanding heavy structural roof truss loads.";
  } else if (lower.includes('rusuk pengaku emboss meningkatkan daya dukung momen')) {
    EXTRA_FEATURE_DESCS[lower] = "Embossed stiffeners increase bending moment capacity and truss stability.";
  } else if (lower.includes('tersertifikasi dan terdaftar hak kekayaan intelektual resmi')) {
    EXTRA_FEATURE_DESCS[lower] = "Officially certified and protected by registered intellectual property rights.";
  } else if (lower.includes('didukung perhitungan software struktur maxicad kencana')) {
    EXTRA_FEATURE_DESCS[lower] = "Supported by KENCANA's proprietary MaxiCAD structural engineering software.";
  } else if (lower.includes('telah melalui pengujian laboratorium mekanik')) {
    EXTRA_FEATURE_DESCS[lower] = "Verified through rigorous mechanical tensile laboratory testing.";
  } else if (lower.includes('lapisan kristal spangle baja tampak jelas')) {
    EXTRA_FEATURE_DESCS[lower] = "Distinctive spangle crystal coating signifies authentic high-grade Zinium steel.";
  } else if (lower.includes('bentuk asimetris reng kencana mencegah pergeseran genteng')) {
    EXTRA_FEATURE_DESCS[lower] = "KENCANA asymmetrical batten design prevents tile slippage and ensures secure seating.";
  } else if (lower.includes('celah tali air 10x10 mm memberikan garis bayangan')) {
    EXTRA_FEATURE_DESCS[lower] = "10x10 mm reveal gap creates clean architectural shadow lines along wall perimeters.";
  } else if (lower.includes('meredam pergerakan muai susut dinding')) {
    EXTRA_FEATURE_DESCS[lower] = "Absorbs wall thermal movement to eliminate unsightly perimeter hairline cracking.";
  } else if (lower.includes('baja ringan lapis seng-aluminium g550')) {
    EXTRA_FEATURE_DESCS[lower] = "High-tensile zinc-aluminium coated steel G550 resistant to rust and deformation.";
  } else if (lower.includes('profil c kaku penggantung utama rangka plafon gypsum')) {
    EXTRA_FEATURE_DESCS[lower] = "Rigid C-profile main runner suspension frame for gypsum ceiling systems.";
  } else if (lower.includes('profil siku l perimeter dinding plafon')) {
    EXTRA_FEATURE_DESCS[lower] = "L-shaped perimeter wall angle profile for neat, level ceiling edges.";
  } else if (lower.includes('sekrup berulir tajam khusus pemasangan papan gipsum')) {
    EXTRA_FEATURE_DESCS[lower] = "Sharp drywall screws specially designed for gypsum board attachment to steel framing.";
  } else if (lower.includes('pita kain dan pasta kompon untuk menutup sambungan')) {
    EXTRA_FEATURE_DESCS[lower] = "Perforated joint tape and compound for seamless, flush drywall finishes.";
  } else if (lower.includes('lekukan gelombang simetris melengkung mengalirkan air hujan')) {
    EXTRA_FEATURE_DESCS[lower] = "Symmetrical curved wave valleys drain torrential rainwater smoothly without overflow.";
  } else if (lower.includes('alur kapiler ganda pada sambungan samping mencegah rembesan')) {
    EXTRA_FEATURE_DESCS[lower] = "Double capillary overlap grooves block water seepage under severe wind conditions.";
  } else if (lower.includes('material baja lapis zinium kokoh berbobot ringan')) {
    EXTRA_FEATURE_DESCS[lower] = "Sturdy, lightweight Zinium coated steel certified to SNI 4096:2007.";
  } else if (lower.includes('pemasangan modular cepat menghemat waktu pengerjaan')) {
    EXTRA_FEATURE_DESCS[lower] = "Rapid modular installation saves labor time and accelerates project completion.";
  } else if (lower.includes('jarak reng dan panjang lembaran disesuaikan')) {
    EXTRA_FEATURE_DESCS[lower] = "Batten spacing and tile sheet dimensions customized to order requirements.";
  } else if (lower.includes('bobot ringan hanya sebagian kecil dari genteng konvensional')) {
    EXTRA_FEATURE_DESCS[lower] = "Ultra-lightweight tile only a fraction of concrete tile weight, safer for buildings.";
  } else if (lower.includes('tersedia dalam beragam pilihan warna color coated')) {
    EXTRA_FEATURE_DESCS[lower] = "Available in diverse oven-baked color coated finishes to suit architectural themes.";
  } else if (lower.includes('nok bubungan segitiga dengan pilihan finishing berpasir')) {
    EXTRA_FEATURE_DESCS[lower] = "Triangular ridge cap available in stone-coated or smooth color coated finishes.";
  } else if (lower.includes('nok bubungan setengah lingkaran yang elegan')) {
    EXTRA_FEATURE_DESCS[lower] = "Elegant semi-circular round ridge cap complementing curved tile facades.";
  } else if (lower.includes('sekrup pengikat berulir tajam untuk mengunci genteng metal')) {
    EXTRA_FEATURE_DESCS[lower] = "Sharp fastener screws to securely lock metal tiles into steel battens.";
  } else if (lower.includes('genteng metal multi-gelombang cakra kencana berdaya tampung')) {
    EXTRA_FEATURE_DESCS[lower] = "KENCANA Cakra multi-wave metal tile with maximum rainwater runoff capacity.";
  } else if (lower.includes('bobot hanya 1/10 genteng beton mengurangi beban gempa')) {
    EXTRA_FEATURE_DESCS[lower] = "Weighing only 1/10 of concrete tiles, significantly reducing earthquake inertia loads.";
  } else if (lower.includes('geometri profil klasik dengan alur kapiler kedap air')) {
    EXTRA_FEATURE_DESCS[lower] = "Classic tile geometry with watertight capillary grooves resisting extreme tropical weather.";
  } else if (lower.includes('estetika atap tradisional indonesia berpadu dengan ketahanan baja modern')) {
    EXTRA_FEATURE_DESCS[lower] = "Traditional Indonesian roof aesthetics paired with termite-proof modern steel durability.";
  } else if (lower.includes('genteng metal klasik kencana profil tradisional ringan')) {
    EXTRA_FEATURE_DESCS[lower] = "KENCANA Classic metal roof tile with traditional lightweight profile and anti-rust warranty.";
  } else if (lower.includes('taburan pasir batu alam alami meredam suara hujan deras')) {
    EXTRA_FEATURE_DESCS[lower] = "Natural stone granule coating dampens heavy rain impact noise and shields against solar heat.";
  } else if (lower.includes('profil cekungan besar dengan alur kapiler ganda')) {
    EXTRA_FEATURE_DESCS[lower] = "Large wave valleys with dual capillary grooves ensuring 100% leak-free performance.";
  } else if (lower.includes('struktur gelombang kokoh tahan benturan dan bebas rayap')) {
    EXTRA_FEATURE_DESCS[lower] = "Sturdy wave structure resistant to impacts, rust-free, and totally termite-proof.";
  } else if (lower.includes('genteng metal berpasir rocky kencana peredam bising')) {
    EXTRA_FEATURE_DESCS[lower] = "KENCANA Rocky stone-coated metal tile with rain noise dampening and thermal comfort.";
  } else if (lower.includes('cekungan ekstra besar sedalam 25 mm mengalirkan debit air')) {
    EXTRA_FEATURE_DESCS[lower] = "Extra-deep 25 mm wave valleys discharge high rainwater volumes rapidly without ponding.";
  } else if (lower.includes('sistem kuncian overlap mekanis rapat mencegah kebocoran badai')) {
    EXTRA_FEATURE_DESCS[lower] = "Tight mechanical overlap locking prevents storm-driven rain seepage.";
  } else if (lower.includes('profil gelombang mantap dari baja zinium berstandar sni')) {
    EXTRA_FEATURE_DESCS[lower] = "Robust wave profile made from SNI 4096:2007 certified Zinium steel.";
  } else if (lower.includes('genteng metal tora-tora kencana cekungan ekstra besar')) {
    EXTRA_FEATURE_DESCS[lower] = "KENCANA Tora-Tora metal tile with extra-large valleys for maximum water drainage.";
  } else {
    // Generic fallback translation if any
    EXTRA_FEATURE_DESCS[lower] = clean;
  }
});

console.log('Extra featureDescs translated:', Object.keys(EXTRA_FEATURE_DESCS).length);
fs.writeFileSync('extra_feature_descs.json', JSON.stringify(EXTRA_FEATURE_DESCS, null, 2));
