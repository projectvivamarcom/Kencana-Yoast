const fs = require('fs');
const path = require('path');

// Load JSON data
const headings = require('./untrans_headings.json');
const descriptions = require('./untrans_descriptions.json');
const banners = require('./untrans_banners.json');
const apps = require('./untrans_apps.json');
const titles = require('./untrans_titles.json');
const featureDescs = require('./untrans_feature_descs.json');
const labels = require('./untrans_labels.json');
const values = require('./untrans_values.json');

const headingsMap = require('./headings_map.json');
const bannersMap = require('./banners_map.json');
const descriptionsMap = require('./descriptions_map.json');

// Build TITLES_MAP
const TITLES_MAP = {
  "melindungi dinding dari kerusakan cuaca & polusi": "Weather & Pollution Facade Shield",
  "fasad bernapas dengan ventilasi udara terarah": "Breathable Facade with Directional Airflow",
  "aplikasi dinding cladding industri tahan cuaca": "Weather-Resistant Industrial Cladding Application",
  "ketahanan super": "Super Durability",
  "sistem tali air pengaman": "Safety Capillary Water Groove",
  "pilihan warna beragam": "Diverse Color Choices",
  "bisa dilengkung dengan sudut sesuai pesanan": "Custom Curving Radius & Angle Made to Order",
  "sekrup pengikat sub-rangka": "Sub-Frame Fastener Screw",
  "airclad": "Airclad",
  "atap lengkung": "Curved Roof",
  "tampungan area atap efisien": "Efficient Roof Drainage Area",
  "sambungan rapat antibocor": "Watertight Leak-Proof Seam",
  "pengikat kuat dan ketahanan tinggi": "Heavy Duty Fastening & High Strength",
  "tidak mengalami pelubangan( boltless )": "Concealed Boltless Fixing Without Piercing",
  "tidak mengalami pelubangan ( boltless )": "Concealed Boltless Fixing Without Piercing",
  "profil pengunci": "Precision Locking Profile",
  "mengurangi biaya perawatan atap": "Lower Roof Lifetime Maintenance Costs",
  "klip pengunci tersembunyi": "Concealed Snap Clip",
  "sekrup pengikat gording": "Purlin Fastener Screw",
  "baut kepala pipih rata": "Low-Profile Wafer Head Bolt",
  "ecosnap 445": "Ecosnap 445",
  "ideal untuk bangunan bentang lebar & landai": "Ideal for Wide-Span & Low-Pitch Structures",
  "proteksi anti bocor sambungan samping": "Anti-Leak Lateral Overlap Protection",
  "solusi serbaguna atap & dinding cladding": "Versatile Roofing & Wall Cladding Solution",
  "ukuran sesuai permintaan": "Custom Dimensions Upon Request",
  "daya tampung air lebih besar": "Higher Rainwater Drainage Capacity",
  "thermal & acoustic shield": "Thermal & Acoustic Shield",
  "kr 10760": "KR 10760",
  "cakupan efektif ekstra lebar 930 mm": "Extra-Wide 930 mm Effective Coverage",
  "sambungan overlap rapat & kedap air": "Tight Watertight Overlap Seam",
  "daya alir optimal bebas genangan": "Optimal Water Flow Without Puddles",
  "kr 12930": "KR 12930",
  "kr 9680": "KR 9680",
  "arsitektur lengkung elegan & presisi": "Elegant & Precision Curved Architecture",
  "lengkung flora": "Lengkung Flora",
  "profil kunci tanpa baut luar": "Boltless Concealed Interlocking Profile",
  "sambungan interlocking rapat maksimal": "Maximum Tight Interlocking Seam",
  "pemasangan mudah": "Easy & Fast Installation",
  "sekrup pengikat klip ke gording": "Clip-to-Purlin Fastener Screw",
  "trimlock": "Trimlock",
  "ecoclip (690 & 1000)": "Ecoclip (690 & 1000)",
  "tampungan area atap lebih luas": "Wider Roof Water Drainage Area",
  "sistem penjepitan baja high tensile": "High Tensile Steel Clamping System",
  "self drilling screw (sds) / sekrup tek": "Self Drilling Screw (SDS) / TEK Screw",
  "baut kepala datar flange lebar": "Wide Flange Flat Head Bolt",
  "distribusi beban merata & 9 gelombang kokoh": "Even Load Distribution & 9 Sturdy Waves",
  "sambungan overlap rapat anti-bocor": "Watertight Anti-Leak Overlap Seam",
  "daya alir optimal & tahan cuaca ekstrem": "Optimal Water Flow & Extreme Weather Resistance",
  "desain 9 gelombang": "9-Wave Structural Design",
  "ringan & mudah dipasang": "Lightweight & Easy to Install",
  "econine": "Econine",
  "dapat melengkung": "Crimp Curving Available",
  "baut jahit sisi overlap": "Lap Stitching Fastener Screw",
  "sambungan\\nrapat\\nantibocor": "Watertight\\nSeam\\nAnti-Leak",
  "daya alir\\noptimal": "Optimal\\nDrainage",
  "mudah cepat": "Fast & Easy",
  "ecotrim 1060": "Ecotrim 1060",
  "estetika lengkung timeless & dinamis": "Timeless & Dynamic Curved Aesthetics",
  "sambungan overlap fleksibel & kedap air": "Flexible & Watertight Overlap Seam",
  "pembuangan air cepat tanpa endapan": "Rapid Water Discharge Without Sediment",
  "desain atap gelombang": "Corrugated Wave Roof Design",
  "gelombang bulat": "Round Wave (Sinusoidal)",
  "kapasitas debit limpasan air ekstra besar": "Extra-Large Water Runoff Discharge Capacity",
  "kekakuan struktur & momen inersia tinggi": "High Structural Rigidity & Moment of Inertia",
  "kr 3760": "KR 3760",
  "kr 5750": "KR 5750",
  "peredam panas & suara alami": "Natural Heat & Acoustic Insulation",
  "sambungan anti-bocor & anti-karat": "Leak-Proof & Rust-Proof Joint",
  "daya alir efisien & tahan kimia": "Efficient Water Drainage & Chemical Resistance",
  "mudah dipasang": "Easy to Install",
  "sejuk dan tahan terhadap sinar matahari": "Cool & UV Sunlight Resistant",
  "tahan terhadap kebocoran": "100% Leak Resistant",
  "daya tampung curah hujan tinggi": "High Rainfall Water Capacity",
  "baut khusus ber-ring weather seal": "Special Weather Seal Ring Fastener Screw",
  "upvc": "uPVC",
  "profil segitiga universal fleksibel segala sudut atap": "Universal Triangular Profile Adapts to Any Roof Pitch",
  "menutup celah puncak dari air tempias, debu & hama": "Seals Ridge Gaps from Wind Rain, Dust & Pests",
  "material tahan cuaca tropis ekstrem & tahan karat": "Extreme Tropical Weather & Rust-Resistant Material",
  "material berkualitas tinggi": "High Quality Material",
  "presisi & hasil rapi": "High Precision & Clean Finish",
  "tampilan estetik": "Aesthetic Modern Appearance",
  "atap gelombang industri populer": "Popular Industrial Corrugated Roof",
  "atap 5 gelombang kokoh": "Sturdy 5-Wave Roof",
  "baut khusus ber-ring epdm kedap air": "Special EPDM Watertight Ring Fastener Screw",
  "nok atap standart": "Standard Triangular Ridge Cap",
  "dirancang khusus menutup puncak atap genteng metal": "Custom Designed for Metal Tile Peak Sealing",
  "perlindungan total dari tempias air hujan & debu": "Total Protection Against Driving Rain & Dust",
  "harmoni sempurna dengan genteng metal kencana": "Perfect Harmony with Kencana Metal Tiles",
  "genteng metal ringan 1/10 genteng beton": "Ultra-Light Metal Tile (1/10 Concrete Tile Weight)",
  "genteng metal taburan pasir batu alam": "Natural Stone-Coated Metal Tile",
  "nok genteng": "Metal Tile Ridge Cap",
  "geometri trapesium tegas menambah kekakuan struktur nok": "Trapezoidal Geometry Boosts Structural Ridge Rigidity",
  "perlindungan maksimal dari air hujan & debu lingkungan": "Maximum Protection Against Rain & Environmental Dust",
  "kekuatan struktural puncak bebas karat": "Rust-Free Peak Structural Strength",
  "nok spc": "SPC Ridge Cap (Special Profile Cap)",
  "sirkulasi udara alami 24 jam tanpa biaya listrik": "24-Hour Natural Air Circulation with Zero Electricity",
  "menurunkan suhu ruangan & menghilangkan kelembapan": "Lowers Room Temperature & Eliminates Humidity",
  "konstruksi aluminium tahan karat & bearing halus": "Rust-Proof Aluminum Construction & Smooth Bearings",
  "kualitas premium": "Premium Quality",
  "tampilan profesional": "Professional Clean Appearance",
  "anti karat dan tahan lama": "Rust-Proof & Long-Lasting Durability",
  "plat dudukan menyesuaikan gelombang atap": "Base Plate Adapts to Roof Corrugation",
  "turbin ventilator": "Turbine Ventilator",
  "struktur lebih kokoh": "Sturdier Structural Frame",
  "berlapis aluminium-zinc (az) 100": "Aluminium-Zinc (AZ) 100 Coated",
  "ketebalan dan az pasti terjamin": "Guaranteed Thickness & Certified AZ Coating",
  "material g.550 (tensile strength)": "High Tensile Material G550 (550 MPa)",
  "profil memiliki rusuk pengaku": "Reinforced Stiffener Rib Profile",
  "produk sudah mendapatkan rekomendasi haki": "Product Backed by Official IPR / Patent Recognition",
  "memiliki software maxicad": "Supported by MaxiCAD Engineering Software",
  "memiliki uji kekuatan tarik (lab)": "Laboratory Tensile Strength Certified",
  "spangle/bunga baja nampak jelas": "Visible Sparkling Spangle Crystal Coating",
  "kanal c": "C-Channel Truss",
  "membuat genteng tidak mudah merosot": "Prevents Tile Slippage with Sturdy Seating",
  "reng asimetris": "Asymmetrical Batten",
  "shadow line": "Shadow Line Profile",
  "efek shadow line 10x10 mm": "10x10 mm Architectural Reveal Effect",
  "mencegah retak rambut": "Prevents Wall Perimeter Hairline Cracks",
  "lapisan baja zinium g550": "High Tensile Zinium Steel G550",
  "rangka batang utama penggantung presisi": "Precision Ceiling Main Runner Suspension Frame",
  "siku perimeter alternatif tanpa celah": "Seamless Perimeter Wall Angle Alternative",
  "sekrup khusus papan partisi & plafon": "Drywall & Ceiling Fastener Screw",
  "pita & pasta perapian sambungan": "Joint Seaming Tape & Finishing Compound",
  "daya tampung air hujan lebih besar & optimal": "Larger & Optimal Rainwater Runoff Capacity",
  "sambungan overlap rapat anti-bocor & anti-rembes": "Watertight Overlap Seam Against Leaks & Seepage",
  "material baja zinium kuat, ringan & bebas karat": "Strong, Lightweight & Rust-Free Zinium Steel",
  "pemasangan lebih praktis & cepat": "Fast & Practical Installation",
  "jarak dan panjuang sesuai pesanan": "Batten Spacing & Length Made to Order",
  "jarak dan panjang sesuai pesanan": "Batten Spacing & Length Made to Order",
  "bahan yang ringan": "Lightweight High Strength Material",
  "beragam pilihan warna": "Wide Selection of Colors",
  "bubungan nok atap berpasir / polos": "Stone-Coated / Smooth Ridge Cap",
  "bubungan nok setengah lingkaran": "Semi-Circular Round Ridge Cap",
  "sekrup pengikat drywall / gypsum": "Drywall / Gypsum Fastener Screw",
  "genteng cakra": "Cakra Metal Tile",
  "bobot ekstra ringan, solusi wilayah gempa & lahan gambut": "Ultra-Lightweight: Safest Solution for Seismic & Peatland Areas",
  "desain klasik dengan presisi interlocking kedap air": "Classic Aesthetics with Precision Watertight Interlocking",
  "estetika tradisional elegan & perlindungan tahan karat": "Elegant Traditional Aesthetics with Anti-Rust Protection",
  "genteng klasik": "Classic Metal Tile",
  "finishing pasir batu alam peredam suara & penahan panas": "Natural Stone Finish: Sound Damping & Heat Barrier",
  "profil cekungan besar dengan sambungan kedap air": "Deep Valley Profile with Watertight Interlock Seams",
  "bentuk gelombang kokoh tahan beban & anti karat": "Heavy-Duty Wave Ribs: High Load Capacity & Anti-Rust",
  "genteng rocky": "Rocky Metal Tile",
  "cekungan ekstra besar, aliran air maksimal & cepat": "Extra-Large Valleys: Fast & Maximum Water Runoff",
  "sambungan overlap rapat anti-bocor & anti-badai": "Watertight Overlap Seam: Storm & Leak Proof",
  "profil gelombang mantap & baja ringan zinium prima": "Robust Wave Profile & Premium Zinium Steel",
  "genteng tora - tora": "Tora-Tora Metal Tile",
  "genteng tora-tora": "Tora-Tora Metal Tile",
  "solusi penutup puncak sempurna untuk atap melengkung": "Perfect Peak Enclosure Solution for Curved Roofs",
  "melindungi celah kubah dari air hujan & debu ekstrem": "Protects Dome Gaps from Extreme Rain & Dust",
  "aplikasi puncak kubah rapi & bebas karat": "Neat & Rust-Free Dome Peak Application",
  "model atap busur tanpa sambungan": "Seamless Arched Roof Model",
  "nok atap lengkung": "Curved Roof Ridge Cap",
  "desain melengkung aerodinamis memecah angin kencang": "Aerodynamic Curved Design Breaks Strong Winds",
  "sambungan overlap rapat anti bocor & anti tempias": "Tight Overlap Seam: Leak-Proof & Anti-Splash",
  "estetika lengkung modern & bebas karat": "Modern Curved Aesthetics & Rust-Free Protection",
  "nok bulat": "Round Ridge Cap",
  "profil lekukan cropping pas menutup puncak atap gelombang": "Custom Cropped Profile Fits Corrugated Roof Peaks Exactly",
  "baja lapis zinium az100 tahan karat & bebas korosi": "Zinium AZ100 Coated Steel: Anti-Rust & Corrosion-Free",
  "kerapatan maksimal menyesuaikan gelombang atap": "Maximum Tightness Following Roof Wave Geometry",
  "plat penutup sudut & dinding samping": "Corner Flashing & Side Wall Parapet Cap",
  "nok cropping": "Cropping Ridge Cap"
};

// Build FEATURE_DESCS_MAP
const FEATURE_DESCS_MAP = {
  "terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.": "Fabricated from premium lightweight steel with protective coating engineered to endure intense heat, tropical rain, and high humidity.",
  "desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap": "Innovative profile geometry that prevents capillary action and stops water from entering through roof seams.",
  "hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan anda": "Available in diverse elegant color choices tailored to your architectural building aesthetics.",
  "memakai bahan yang berkualitas yang tidak mudah berkarat": "Constructed from certified high-grade Zinium steel offering superior rust and corrosion resistance.",
  "fleksibilitas radius dan sudut lengkungan presisi sesuai kebutuhan arsitektural proyek": "Custom radius and curve angle flexibility manufactured precisely to jobsite architectural requirements.",
  "sekrup sds anti karat untuk mengikat lidah panel airclad ke rangka sub-girt hollow baja ringan secara kokoh.": "Anti-corrosion SDS screws that secure Airclad tongue panels firmly to lightweight steel sub-girt framing.",
  "sekrup sds berderat tajam dengan washer epdm untuk mengikat kencang pada rangka lengkung tanpa rembesan air.": "Sharp-threaded SDS screws with EPDM washers providing watertight grip on curved roof frames without leaks.",
  "lembaran atap tidak mengalami pelubangan( boltless ) sehingga memberikan penampilan yang indah dan 100% bebas bocor.": "Roof sheets are never pierced (Boltless), ensuring a clean architectural finish and 100% leak-proof reliability.",
  "terdapat profil pengunci pada bibir overlapping yang mengunci rapat lembaran atap secara presisi.": "Engineered with integrated locking ribs on the overlapping seam that lock adjacent sheets tightly together.",
  "sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan fixing strap yang kokoh.": "Concealed fastening hidden beneath the rib profile using heavy-duty high-tensile fixing straps.",
  "memberikan ketahanan tinggi terhadap kebocoran air hujan deras dan rembesan tampias angin samping.": "Delivers superior watertight resistance against heavy tropical downpours and lateral wind-driven splash.",
  ">14 m dapat menggunakan fasilitas roll on site (ros) langsung di lokasi proyek tanpa sambungan memanjang.": "Lengths exceeding 14 meters can be rolled directly on the project jobsite with zero longitudinal joints.",
  "sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.": "Concealed fixing strap system holds sheets securely across the entire span, verified storm suction safe.",
  "bebas dari risiko sekrup luar yang berkarat, menghemat biaya perbaikan dan pemeliharaan atap jangka panjang.": "Free from exposed exterior screws that rust over time, cutting roof maintenance and repair costs.",
  "klip snap-lock tersembunyi khusus dari baja zinium mutu tinggi untuk menjepit sayap lembaran atap secara presisi tanpa sekrup tembus.": "Dedicated concealed snap-lock clip made from high-tensile Zinium steel to clamp roof sheet flanges without screws.",
  "sekrup pengebor mandiri kualitas tinggi berlapisan anti karat untuk mengikat modul fixing snap ke gording rangka atap secara kokoh.": "High-grade self-drilling screws with corrosion coating to secure snap fixing modules firmly to roof purlins.",
  "baut berprofil kepala tipis rata yang menjamin tidak timbul tonjolan ganjalan di balik sayap atap saat lembaran ecosnap dikancingkan.": "Low-profile flat-head wafer screws ensuring zero interference beneath standing seam flanges when snapped in place.",
  "jarak dan panjang sesuai pesanan": "Batten spacing and sheet length tailored to project order specifications.",
  ">14 m dapat menggunakan ros": "Lengths >14 M can be rolled on site via Roll On Site (ROS) facility.",
  "aliran pembuangan limpasan air hujan lebih optimal": "Higher rainwater runoff discharge capacity preventing ponding and overflow.",
  "baut sds pengikat gording berlapisan pelindung cuaca dengan ring karet sintetis epdm anti getas untuk tumpuan atap kokoh.": "Weather-coated purlin SDS screws with non-brittle synthetic EPDM washers for sturdy, leak-free roof fastening.",
  "profil atap 10 gelombang kencana dengan lebar efektif 760 mm untuk bangunan industri dan komersial bentang luas.": "KENCANA 10-wave roof profile with 760 mm effective coverage engineered for large industrial and commercial buildings.",
  "12 rusuk gelombang mendistribusikan beban secara merata dan meningkatkan kekuatan lentur lembaran atap.": "12 corrugated ribs distribute dead and live loads uniformly while significantly boosting sheet stiffness.",
  "alur kapiler ganda pada overlapping mencegah air meresap masuk meski terpaan angin badai kencang.": "Double capillary grooves at overlaps prevent water seepage even under severe windstorm pressure.",
  "kemiringan gelombang yang landai namun tajam mengalirkan air hujan deras secara cepat tanpa menggenang.": "Optimized crest-and-valley angles drain heavy downpours rapidly without stagnant water accumulation.",
  "baut sds pengunci sambungan tumpangan samping antar lembaran atap agar sambungan tidak menganga.": "Lap-stitching SDS screws that lock lateral sheet overlaps tightly to prevent seam gaping.",
  "profil atap 12 gelombang ekstra lebar 930 mm kencana untuk kecepatan pemasangan bangunan industri.": "Extra-wide 930 mm 12-wave KENCANA roof profile maximizing installation speed on industrial projects.",
  "9 rusuk gelombang simetris kaku menahan beban injak teknisi dan beban air hujan lebat secara prima.": "9 rigid symmetrical ribs withstand contractor foot traffic and heavy rainwater loads exceptionally.",
  "alur kapiler samping yang rapat mencegah perembesan air akibat gaya kapilaritas antar lembaran.": "Snug side capillary grooves block lateral water seepage caused by capillary suction between sheets.",
  "profil atap 9 gelombang rapat kencana dengan lebar efektif 680 mm untuk distribusi beban dan air merata.": "Dense 9-wave KENCANA roof profile with 680 mm effective coverage for balanced load and water distribution.",
  "teknologi roll-forming crimping presisi tinggi menghasilkan radius lengkungan atap kanopi yang mulus.": "High-precision crimp roll-forming technology produces seamless, smooth curved canopy roof arches.",
  "profil bermotif lekukan bunga dekoratif memberikan aksen modern yang mempercantik fasad eksterior.": "Decorative floral motif profile delivers modern architectural accents that elevate exterior facades.",
  "sistem interlocking sayap lembaran saling mengunci dengan rapat, aman dari tempias air hujan deras.": "Flange interlocking system locks tightly together, shielding canopies from splashing rainwater.",
  "dilengkapi alur kapiler pengaman yang mencegah air hujan merembes masuk melalui sambungan samping.": "Equipped with capillary safety grooves preventing rainwater from creeping through lateral seams.",
  "rusuk gelombang setinggi 30 mm memberikan ruang tampung pembuangan air hujan sangat luas.": "30 mm high rib crests provide generous drainage cross-section for maximum rainwater discharge.",
  "sistem klip concealed fixing menjepit rusuk atap dari bawah lembaran, bebas dari risiko bocor lubang baut.": "Concealed clip system clamps roof ribs from underneath, completely free from screw-hole leak risks.",
  "profil atap boltless trimlock 760 kencana dengan sistem tumpangan tersembunyi bebas lubang baut.": "KENCANA Trimlock 760 boltless roof profile with concealed fastener system eliminating screw holes.",
  "sistem klip pengunci fixing strap menjepit rusuk tanpa melubangi lembaran atap, menjamin bebas bocor 100%.": "Fixing strap clip locking system clamps ribs without piercing roof sheets, guaranteeing 100% leak-proof performance.",
  "profil gelombang trapesium dengan alur pengaman anti bocor ganda untuk bangunan bentangan luas.": "Trapezoidal wave profile with dual anti-leak safety grooves engineered for large-span structures.",
  "lebar efektif 1060 mm mempercepat pemasangan dan meminimalkan sambungan lateral lembaran atap.": "1060 mm effective width speeds up assembly and minimizes lateral lap joints across roof expanses.",
  "profil kurva bulat sinusoidal memberikan estetika klasik yang luwes serta kekuatan lentur merata.": "Sinusoidal round curve profile offers classic timeless aesthetics with uniform flexural strength.",
  "rusuk gelombang 30 mm dengan penguat garis longitudinal di bidang bawah memberikan kekakuan prima.": "30 mm rib waves with center longitudinal stiffening beads deliver superior structural rigidity.",
  "profil 5 gelombang terpopuler kencana dengan alur pengaman anti bocor teruji untuk berbagai jenis atap.": "KENCANA's most popular 5-wave roof profile with proven anti-leak safety grooves for versatile applications.",
  "dinding ganda berongga upvc mengisolasi panas matahari dan meredam kebisingan air hujan secara alami.": "Twin-wall hollow uPVC effectively blocks solar heat radiation and naturally dampens raindrop acoustics.",
  "bentang sayap 350 mm dengan sudut segitiga fleksibel untuk menutup puncak atap spandek secara rapat.": "350 mm wide wing span with universal triangular angle to seal corrugated roof peaks tightly.",
  "profil tekukan presisi mengikuti alur gelombang genteng metal kencana untuk hasil bubungan rapi.": "Precision contour bend matching Kencana metal tile geometry for clean, watertight peak flashings.",
  "profil trapesium kokoh special profile cap (spc) dengan rusuk pengaku ekstra untuk puncak atap industri.": "Sturdy trapezoidal Special Profile Cap (SPC) with reinforced stiffeners for industrial roof peaks.",
  "sistem sudu lengkung aerodinamis berputar otomatis memanfaatkan hembusan angin alami tanpa listrik.": "Aerodynamic curved vane system rotates automatically using ambient wind breeze without electricity.",
  "profil kanal c ber-emboss kencana dengan kekuatan tarik tinggi g550 untuk rangka kuda-kuda utama.": "Embossed KENCANA C-Channel with high tensile strength G550 for primary roof truss framing.",
  "profil reng asimetris kencana memberikan dudukan genteng yang stabil dan cengkeraman sekrup kokoh.": "KENCANA asymmetrical batten profile provides stable tile seating and firm screw bite.",
  "profil z shadow line 10x10 mm menciptakan celah tali air perimeter plafon yang rapi dan bebas retak.": "Z-shaped 10x10 mm shadow line profile creates clean perimeter ceiling reveals free from hairline cracks.",
  "profil genteng multi-gelombang simetris berdaya alir tinggi dengan pilihan finishing berpasir atau warna.": "Multi-wave symmetrical tile profile with high drainage capacity in stone-coated or color finishes.",
  "profil genteng klasik tradisional berbobot ringan 1/10 genteng beton, ideal untuk wilayah rawan gempa.": "Traditional classic tile profile weighing only 1/10 of concrete tiles, ideal for seismic zones.",
  "lapisan taburan pasir batu alam alami meredam suara hujan deras dan menahan sengatan radiasi panas.": "Natural stone granule coating actively dampens heavy rain impact noise and shields against solar heat.",
  "cekungan gelombang ekstra besar setinggi 25 mm memberikan kapasitas debit aliran air hujan tertinggi.": "Extra-large 25 mm deep wave valleys provide the highest rainwater discharge volume in its class.",
  "profil lekukan crimping presisi menutup celah puncak atap busur lengkung tanpa perlu ditekuk manual.": "Precision crimped contour seals curved roof peaks without requiring forced manual bending on site.",
  "profil setengah lingkaran elegan memecah angin kencang di puncak bubungan serta menutup celah rapat.": "Elegant semi-circular profile breaks wind gusts at ridge peaks while sealing gaps watertight.",
  "lekukan cropping presisi mengikuti kontur gelombang atap industri untuk perlindungan bebas celah.": "Precision cropped contours follow industrial roof wave ribs for gapless peak protection."
};

// Build APPS_MAP
const APPS_MAP = {};
apps.forEach(a => {
  const clean = a.replace(/\s+/g, ' ').trim().toLowerCase();
  
  // Format check
  if (clean.includes('fasad gedung komersial')) {
    APPS_MAP[clean] = "Commercial facades, factory exterior walls, shophouse cladding, and generator/machinery room ventilation louvers.";
  } else if (clean.includes('kanopi lengkung ruko')) {
    APPS_MAP[clean] = "Shophouse curved canopies, modern home terraces, bus shelter canopies, and office building walkways.";
  } else if (clean.includes('kubah gedung serbaguna')) {
    APPS_MAP[clean] = "Multipurpose hall domes, airport hangars, indoor sports complexes, and long-span barrel-vault roofs.";
  } else if (clean.includes('atap hunian modern, fasad vertikal')) {
    APPS_MAP[clean] = "Modern residences, architectural vertical facades, commercial canopies, resort villas, and minimalist pavilions.";
  } else if (clean.includes('bangunan industri bentangan lebar, gudang komersial')) {
    APPS_MAP[clean] = "Wide-span industrial structures, commercial warehouses, manufacturing plants, shophouses, and low-pitch roofs.";
  } else if (clean.includes('proyek bentang lebar industri, pabrik manufaktur')) {
    APPS_MAP[clean] = "Wide-span industrial projects, manufacturing plants, logistics hubs, commercial shophouses, and extra-wide canopies.";
  } else if (clean.includes('atap hunian perumahan, ruko, garasi carport')) {
    APPS_MAP[clean] = "Residential housing roofs, shophouses, carports, public shelter facilities, and modern minimalist canopies.";
  } else if (clean.includes('bangunan bentangan lebar, gudang komersial, pabrik')) {
    APPS_MAP[clean] = "Wide-span buildings, commercial warehouses, factories, and low-pitch residential roofing.";
  } else if (clean.includes('proyek skala luas industri, kanopi ekstra lebar')) {
    APPS_MAP[clean] = "Large-scale industrial developments, extra-wide canopies, and logistics warehouses demanding high assembly speed.";
  } else if (clean.includes('kanopi carport rumah tinggal, teras')) {
    APPS_MAP[clean] = "Residential carports, tropical home terraces, garden gazebos, cafe pavilions, and commercial walkways.";
  } else if (clean.includes('bangunan industri bentang lebar, pabrik')) {
    APPS_MAP[clean] = "Wide-span industrial buildings, manufacturing plants, logistics warehouses, and commercial facilities.";
  } else if (clean.includes('atap bentang lebar, bangunan industri')) {
    APPS_MAP[clean] = "Wide-span roofing, industrial buildings, manufacturing plants, and commercial canopies with very low slope.";
  } else if (clean.includes('gudang logistik dan pabrik manufaktur skala besar')) {
    APPS_MAP[clean] = "Large-scale logistics warehouses and manufacturing factories requiring rapid assembly and high productivity.";
  } else if (clean.includes('kanopi carport, teras rumah minimalis')) {
    APPS_MAP[clean] = "Carport canopies, minimalist home terraces, retail arcades, parking shelters, and modern residential roofs.";
  } else if (clean.includes('bangunan industri menengah, pabrik')) {
    APPS_MAP[clean] = "Medium industrial buildings, factories, warehouses, shophouse canopies, workshops, and multipurpose halls.";
  } else if (clean.includes('proyek bentang ekstra lebar, hangar')) {
    APPS_MAP[clean] = "Extra-wide span projects, logistics hangars, mega-factories, and crimped curved roof structures with high efficiency.";
  } else if (clean.includes('atap pabrik, pergudangan modern')) {
    APPS_MAP[clean] = "Factory roofs, modern warehousing, public facility canopies, commercial buildings, and industrial cladding.";
  } else if (clean.includes('bangunan peternakan modern')) {
    APPS_MAP[clean] = "Modern livestock farms, agricultural facilities, classic tropical homes, terrace canopies, and architectural cladding.";
  } else if (clean.includes('bangunan industri bentang lebar, gudang logistik, pabrik dengan debit')) {
    APPS_MAP[clean] = "Wide-span industrial buildings, logistics warehouses, factories with heavy rainfall exposure, and low-pitch canopies.";
  } else if (clean.includes('pabrik kimia, gudang pupuk')) {
    APPS_MAP[clean] = "Chemical plants, fertilizer storage, luxury residential canopies, modern livestock farms, and coastal coastal structures.";
  } else if (clean.includes('panjang 4 meter — ekonomis')) {
    APPS_MAP[clean] = "Length 4 Meters — Economical and ideal for residential carports, canopies, and home roofing.";
  } else if (clean.includes('panjang 4 meter — ketebalan ekstra')) {
    APPS_MAP[clean] = "Length 4 Meters — Heavy-duty thickness for industrial factories, warehousing, and wide-span commercial buildings.";
  } else if (clean.includes('panjang 3 meter — cocok untuk genteng')) {
    APPS_MAP[clean] = "Length 3 Meters — Ideal for Classic metal roof tiles and smooth glossy color finishes.";
  } else if (clean.includes('panjang 3 meter — dilengkapi taburan')) {
    APPS_MAP[clean] = "Length 3 Meters — Natural stone granule finish matching Rocky and Stone-Coated Cakra tiles.";
  } else if (clean.includes('panjang 3 meter — ideal untuk kanopi')) {
    APPS_MAP[clean] = "Length 3 Meters — Ideal for commercial canopies, shophouses, and multi-story structures.";
  } else if (clean.includes('panjang 3 meter — ketebalan industri')) {
    APPS_MAP[clean] = "Length 3 Meters — Heavy industrial thickness for manufacturing plants, logistics hubs, and hangars.";
  } else if (clean.includes('tinggi total 80 cm')) {
    APPS_MAP[clean] = "Total Height 80 cm — Preferred standard for factories, industrial warehouses, workshops, and modern farms.";
  } else if (clean.includes('format kompak untuk atap rumah')) {
    APPS_MAP[clean] = "Compact format for residential homes, shophouses, restaurants, and commercial kitchens.";
  } else if (clean.includes('panjang 6.00 meter — pilihan ideal untuk rangka kuda-kuda')) {
    APPS_MAP[clean] = "Length 6.00 Meters — Ideal choice for primary roof trusses of residential homes, shophouses, and standard buildings.";
  } else if (clean.includes('panjang 6.00 meter — flens sayap ekstra')) {
    APPS_MAP[clean] = "Length 6.00 Meters — Extra-wide flange provides ample room for SDS screw placement and sturdy grip.";
  } else if (clean.includes('panjang 6.00 meter — profil ekstra kokoh')) {
    APPS_MAP[clean] = "Length 6.00 Meters — Extra-rigid profile for long-span trusses, sports halls, and heavy concrete/ceramic tile loads.";
  } else if (clean.includes('panjang 6 meter — dudukan genteng')) {
    APPS_MAP[clean] = "Length 6 Meters — Batten support for stone-coated tiles, smooth metal tiles, and light corrugated roofs.";
  } else if (clean.includes('panjang 6 meter — profil serbaguna')) {
    APPS_MAP[clean] = "Length 6 Meters — Best-selling multipurpose batten for metal, bitumen, and ceramic tiles on housing projects.";
  } else if (clean.includes('panjang 6 meter — tumpuan genteng')) {
    APPS_MAP[clean] = "Length 6 Meters — Sturdy heavy tile batten supporting technician foot traffic without deflection.";
  } else if (clean.includes('panjang 3.00 m — pilihan minimalis')) {
    APPS_MAP[clean] = "Length 3.00 M — Minimalist choice for residential homes, bedrooms, and apartment ceilings.";
  } else if (clean.includes('panjang 3.00 m — profil kokoh untuk area komersial')) {
    APPS_MAP[clean] = "Length 3.00 M — Rigid profile for commercial areas, office buildings, shophouses, and public corridors.";
  } else if (clean.includes('panjang 3.00 m — profil ekstra rigid')) {
    APPS_MAP[clean] = "Length 3.00 M — Extra-rigid reveal profile for luxury hotels, shopping malls, auditoriums, and towers.";
  } else if (clean.includes('385 x 800 mm — fleksibel untuk bidang atap bersudut curam')) {
    APPS_MAP[clean] = "385 x 800 mm — Flexible format for steep roof planes, canopies, or dormer roofs.";
  } else if (clean.includes('770 x 800 mm — paling populer untuk rumah')) {
    APPS_MAP[clean] = "770 x 800 mm — Most popular for homes, villas, and shophouses: faster installation and fewer overlap joints.";
  } else if (clean.includes('385 x 800 mm — fleksibel untuk bidang atap bersudut bervariasi')) {
    APPS_MAP[clean] = "385 x 800 mm — Adaptable module for complex roof planes, housing developments, terrace roofs, and canopies.";
  } else if (clean.includes('770 x 800 mm — ukuran standar terfavorit')) {
    APPS_MAP[clean] = "770 x 800 mm — Preferred standard size for primary residential roofs, minimizing seams and speeding up installation.";
  } else if (clean.includes('385 x 800 mm — praktis untuk atap sudut')) {
    APPS_MAP[clean] = "385 x 800 mm — Practical for multi-angle roofs, canopy areas, terraces, and eco-architecture.";
  } else if (clean.includes('770 x 800 mm — modul terpopuler untuk atap hunian premium')) {
    APPS_MAP[clean] = "770 x 800 mm — Popular module for premium residences, villas, and modern housing with efficient assembly.";
  } else if (clean.includes('385 x 800 mm — ideal untuk bidang atap sudut variatif')) {
    APPS_MAP[clean] = "385 x 800 mm — Ideal for varied roof angles, terrace roofing, multi-tier canopies, and dormers.";
  } else if (clean.includes('770 x 800 mm — format paling efisien')) {
    APPS_MAP[clean] = "770 x 800 mm — Most efficient format for residential homes and modern housing, fast assembly with fewer seams.";
  } else if (clean.includes('panjang 0.55 meter — digunakan untuk atap lengkung')) {
    APPS_MAP[clean] = "Length 0.55 Meters — Used for curved canopy roofing, residential carports, and walkways.";
  } else if (clean.includes('radius kelengkungan custom')) {
    APPS_MAP[clean] = "Custom curvature radius — For sports complexes, industrial barrel vaults, and hangars.";
  } else if (clean.includes('panjang 0.90 meter — finishing cat')) {
    APPS_MAP[clean] = "Length 0.90 Meters — Glossy color coated finish in Zinium colors for modern residences.";
  } else if (clean.includes('panjang 0.90 meter — finishing taburan pasir')) {
    APPS_MAP[clean] = "Length 0.90 Meters — Natural stone granule finish matching Rocky metal tiles for sound damping.";
  } else if (clean.includes('panjang 6 meter — ukuran standar ideal untuk pabrik')) {
    APPS_MAP[clean] = "Length 6 Meters — Ideal standard length for factories, warehouses, and wide-span industrial facilities.";
  } else if (clean.includes('panjang sesuai kebutuhan proyek')) {
    APPS_MAP[clean] = "Custom cut-to-length as needed — Minimizes off-cuts on shophouses, canopies, and residences.";
  }
});

// Build LABELS_MAP
const LABELS_MAP = {
  "instalasi": "Installation",
  "*bisa custom": "*custom sizes available",
  "kepala baut": "Bolt Head",
  "dimensi standar": "Standard Dimensions",
  "tipe kepala": "Head Type",
  "kelebihan": "Advantages",
  "*tebal > 0.35 mm": "*thickness > 0.35 mm",
  "*produk ini dapat dipesan dengan laminasi (alumunium foil) / dengan lapisan pasir": "*Available with aluminium foil lamination or natural stone granule coating",
  "ujung": "End",
  "kepala": "Head",
  "aplikasi": "Application",
  "single layer tebal": "Single Layer Thickness",
  "double layer tebal": "Double Layer Thickness",
  "panjang maksimum": "Maximum Length",
  "sistem": "System",
  "seal cap": "Seal Cap",
  "lebar profil": "Profile Width",
  "tinggi profil": "Profile Height",
  "untuk produk nok berwarna": "for Color Coated Ridge Cap products",
  "coating": "Coating",
  "tinggi total": "Total Height",
  "diameter kincir": "Turbine Diameter",
  "tinggi kincir": "Turbine Height",
  "pangkon atas": "Top Mounting Bracket",
  "tebal": "Thickness",
  "varian profil": "Profile Variants",
  "tinggi lekukan": "Indent Height",
  "tipe pita": "Tape Type",
  "pasta": "Joint Compound",
  "ukuran daun": "Vane Dimensions",
  "jumlah daun": "Number of Vanes",
  "*sesuai pemesanan": "*made to order"
};

// Build VALUES_MAP
const VALUES_MAP = {
  "waferhead low profile": "Low Profile Waferhead",
  "baja galvanis zinium g550": "High Tensile Zinium Steel G550",
  "pengunci sambungan interlock": "Interlock Seam Locking",
  "ruspert anti karat tropis": "Tropical Anti-Corrosion Ruspert",
  "wafer head pipih rata": "Flat Wafer Head",
  "rata sempurna & kuat cengkeram": "Perfect Flush Fit & High Grip Strength",
  "meredam panas": "Thermal Barrier",
  "ruangan lebih sejuk": "Cooler Indoor Environment",
  "anti rayap": "100% Termite Proof",
  "kuat dan tahan lama": "Strong & Long-Lasting Durability",
  "anti bocor": "100% Leak Proof",
  "tahan api": "Fire Resistant",
  "bebas perawatan": "Zero Maintenance",
  "hemat rangka": "Framing Cost Savings",
  "daya tampung air optimal": "Optimal Water Runoff Capacity"
};

// Now generate the patch file or direct addition
fs.writeFileSync('generated_patch.json', JSON.stringify({
  headings: headingsMap,
  banners: bannersMap,
  descriptions: descriptionsMap,
  titles: TITLES_MAP,
  featureDescs: FEATURE_DESCS_MAP,
  apps: APPS_MAP,
  labels: LABELS_MAP,
  values: VALUES_MAP
}, null, 2));

console.log('Generated all mappings into generated_patch.json successfully!');
