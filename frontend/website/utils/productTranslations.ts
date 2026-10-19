/**
 * Comprehensive Product Page Bilingual Translations
 * Translates product technical details, specifications, features, accessories,
 * type variations, installation steps, and banners between Indonesian (ID) and English (EN).
 */

export interface ProductTextMap {
  [idText: string]: string
}

// 1. Feature Titles & Short Headlines
export const FEATURE_TITLES_EN: ProductTextMap = {
  'sesuai untuk bentangan lebar': 'Suitable for Wide Spans',
  'sistem tumpangan': 'Interlocking Overlap System',
  'pengikat tersembunyi': 'Concealed Fastener System',
  'pemasangan cepat': 'Fast & Easy Installation',
  'tahan bocor': '100% Leak Resistant',
  'menahan beban angin yang cukup kuat': 'High Wind Load Resistance',
  'tahan karat': 'Anti-Corrosion Zinium Steel',
  'fasilitas roll on site (ros)': 'Roll On Site (ROS) Available',
  'alur pengaman anti bocor': 'Anti-Leak Safety Rib Groove',
  'profil gelombang eksklusif': 'Exclusive Wave Profile',
  'anti rayap & tahan api': 'Termite & Fire Proof',
  'presisi tinggi': 'High Dimensional Precision',
  'ringan & kokoh': 'Lightweight & High Strength',
  'hemat biaya rangka': 'Cost-Efficient Framing Spans',
  'ramah lingkungan': 'Eco-Friendly & Recyclable',
  'garansi kualitas': 'SNI Certified Quality',
  'peredam panas & suara': 'Thermal & Acoustic Shield',
  'pemasangan rapi & presisi': 'Seamless & Level Alignment',
  'kuat menahan beban': 'Heavy Duty Load Capacity',
  'desain ergonomis': 'Ergonomic Structural Design',
  'anti lendut': 'Sag-Resistant Rigid Profile',
  'struktur kokoh ber-emboss': 'Rigid Embossed Stiffener',
  'daya alir optimal': 'Optimal Water Drainage Capacity',
  'sambungan rapat': 'Watertight Precision Overlap',
  'baja ringan sni': 'Official SNI Standard Steel',
  'lapisan zinium prima': 'Premium Zinium Coating',
  'kekuatan g550': 'High Tensile Strength G550',
  'tahan gempa': 'Earthquake-Resistant Toughness',
  'bebas biaya perawatan': 'Zero Maintenance Lifetime',
  'tahan cuaca ekstrem': 'Extreme Weather Resistant',
  'bebas paku sekrup luar': 'Boltless Concealed Finish',
  'desain modern': 'Modern Architectural Aesthetics'
,
  'melindungi dinding dari kerusakan cuaca & polusi': 'Weather & Pollution Facade Shield',
  'fasad bernapas dengan ventilasi udara terarah': 'Breathable Facade with Directional Airflow',
  'aplikasi dinding cladding industri tahan cuaca': 'Weather-Resistant Industrial Cladding Application',
  'ketahanan super': 'Super Durability',
  'sistem tali air pengaman': 'Safety Capillary Water Groove',
  'pilihan warna beragam': 'Diverse Color Choices',
  'bisa dilengkung dengan sudut sesuai pesanan': 'Custom Curving Radius & Angle Made to Order',
  'sekrup pengikat sub-rangka': 'Sub-Frame Fastener Screw',
  'airclad': 'Airclad',
  'atap lengkung': 'Curved Roof',
  'tampungan area atap efisien': 'Efficient Roof Drainage Area',
  'sambungan rapat antibocor': 'Watertight Leak-Proof Seam',
  'pengikat kuat dan ketahanan tinggi': 'Heavy Duty Fastening & High Strength',
  'tidak mengalami pelubangan( boltless )': 'Concealed Boltless Fixing Without Piercing',
  'tidak mengalami pelubangan ( boltless )': 'Concealed Boltless Fixing Without Piercing',
  'profil pengunci': 'Precision Locking Profile',
  'mengurangi biaya perawatan atap': 'Lower Roof Lifetime Maintenance Costs',
  'klip pengunci tersembunyi': 'Concealed Snap Clip',
  'sekrup pengikat gording': 'Purlin Fastener Screw',
  'baut kepala pipih rata': 'Low-Profile Wafer Head Bolt',
  'ecosnap 445': 'Ecosnap 445',
  'ideal untuk bangunan bentang lebar & landai': 'Ideal for Wide-Span & Low-Pitch Structures',
  'proteksi anti bocor sambungan samping': 'Anti-Leak Lateral Overlap Protection',
  'solusi serbaguna atap & dinding cladding': 'Versatile Roofing & Wall Cladding Solution',
  'ukuran sesuai permintaan': 'Custom Dimensions Upon Request',
  'daya tampung air lebih besar': 'Higher Rainwater Drainage Capacity',
  'thermal & acoustic shield': 'Thermal & Acoustic Shield',
  'kr 10760': 'KR 10760',
  'cakupan efektif ekstra lebar 930 mm': 'Extra-Wide 930 mm Effective Coverage',
  'sambungan overlap rapat & kedap air': 'Tight Watertight Overlap Seam',
  'daya alir optimal bebas genangan': 'Optimal Water Flow Without Puddles',
  'kr 12930': 'KR 12930',
  'kr 9680': 'KR 9680',
  'arsitektur lengkung elegan & presisi': 'Elegant & Precision Curved Architecture',
  'lengkung flora': 'Lengkung Flora',
  'profil kunci tanpa baut luar': 'Boltless Concealed Interlocking Profile',
  'sambungan interlocking rapat maksimal': 'Maximum Tight Interlocking Seam',
  'pemasangan mudah': 'Easy & Fast Installation',
  'sekrup pengikat klip ke gording': 'Clip-to-Purlin Fastener Screw',
  'trimlock': 'Trimlock',
  'ecoclip (690 & 1000)': 'Ecoclip (690 & 1000)',
  'tampungan area atap lebih luas': 'Wider Roof Water Drainage Area',
  'sistem penjepitan baja high tensile': 'High Tensile Steel Clamping System',
  'self drilling screw (sds) / sekrup tek': 'Self Drilling Screw (SDS) / TEK Screw',
  'baut kepala datar flange lebar': 'Wide Flange Flat Head Bolt',
  'distribusi beban merata & 9 gelombang kokoh': 'Even Load Distribution & 9 Sturdy Waves',
  'sambungan overlap rapat anti-bocor': 'Watertight Anti-Leak Overlap Seam',
  'daya alir optimal & tahan cuaca ekstrem': 'Optimal Water Flow & Extreme Weather Resistance',
  'desain 9 gelombang': '9-Wave Structural Design',
  'ringan & mudah dipasang': 'Lightweight & Easy to Install',
  'econine': 'Econine',
  'dapat melengkung': 'Crimp Curving Available',
  'baut jahit sisi overlap': 'Lap Stitching Fastener Screw',
  'sambungan\nrapat\nantibocor': 'Watertight\nSeam\nAnti-Leak',
  'daya alir\noptimal': 'Optimal\nDrainage',
  'mudah cepat': 'Fast & Easy',
  'ecotrim 1060': 'Ecotrim 1060',
  'estetika lengkung timeless & dinamis': 'Timeless & Dynamic Curved Aesthetics',
  'sambungan overlap fleksibel & kedap air': 'Flexible & Watertight Overlap Seam',
  'pembuangan air cepat tanpa endapan': 'Rapid Water Discharge Without Sediment',
  'desain atap gelombang': 'Corrugated Wave Roof Design',
  'gelombang bulat': 'Round Wave (Sinusoidal)',
  'kapasitas debit limpasan air ekstra besar': 'Extra-Large Water Runoff Discharge Capacity',
  'kekakuan struktur & momen inersia tinggi': 'High Structural Rigidity & Moment of Inertia',
  'kr 3760': 'KR 3760',
  'kr 5750': 'KR 5750',
  'peredam panas & suara alami': 'Natural Heat & Acoustic Insulation',
  'sambungan anti-bocor & anti-karat': 'Leak-Proof & Rust-Proof Joint',
  'daya alir efisien & tahan kimia': 'Efficient Water Drainage & Chemical Resistance',
  'mudah dipasang': 'Easy to Install',
  'sejuk dan tahan terhadap sinar matahari': 'Cool & UV Sunlight Resistant',
  'tahan terhadap kebocoran': '100% Leak Resistant',
  'daya tampung curah hujan tinggi': 'High Rainfall Water Capacity',
  'baut khusus ber-ring weather seal': 'Special Weather Seal Ring Fastener Screw',
  'upvc': 'uPVC',
  'profil segitiga universal fleksibel segala sudut atap': 'Universal Triangular Profile Adapts to Any Roof Pitch',
  'menutup celah puncak dari air tempias, debu & hama': 'Seals Ridge Gaps from Wind Rain, Dust & Pests',
  'material tahan cuaca tropis ekstrem & tahan karat': 'Extreme Tropical Weather & Rust-Resistant Material',
  'material berkualitas tinggi': 'High Quality Material',
  'presisi & hasil rapi': 'High Precision & Clean Finish',
  'tampilan estetik': 'Aesthetic Modern Appearance',
  'atap gelombang industri populer': 'Popular Industrial Corrugated Roof',
  'atap 5 gelombang kokoh': 'Sturdy 5-Wave Roof',
  'baut khusus ber-ring epdm kedap air': 'Special EPDM Watertight Ring Fastener Screw',
  'nok atap standart': 'Standard Triangular Ridge Cap',
  'dirancang khusus menutup puncak atap genteng metal': 'Custom Designed for Metal Tile Peak Sealing',
  'perlindungan total dari tempias air hujan & debu': 'Total Protection Against Driving Rain & Dust',
  'harmoni sempurna dengan genteng metal kencana': 'Perfect Harmony with Kencana Metal Tiles',
  'genteng metal ringan 1/10 genteng beton': 'Ultra-Light Metal Tile (1/10 Concrete Tile Weight)',
  'genteng metal taburan pasir batu alam': 'Natural Stone-Coated Metal Tile',
  'nok genteng': 'Metal Tile Ridge Cap',
  'geometri trapesium tegas menambah kekakuan struktur nok': 'Trapezoidal Geometry Boosts Structural Ridge Rigidity',
  'perlindungan maksimal dari air hujan & debu lingkungan': 'Maximum Protection Against Rain & Environmental Dust',
  'kekuatan struktural puncak bebas karat': 'Rust-Free Peak Structural Strength',
  'nok spc': 'SPC Ridge Cap (Special Profile Cap)',
  'sirkulasi udara alami 24 jam tanpa biaya listrik': '24-Hour Natural Air Circulation with Zero Electricity',
  'menurunkan suhu ruangan & menghilangkan kelembapan': 'Lowers Room Temperature & Eliminates Humidity',
  'konstruksi aluminium tahan karat & bearing halus': 'Rust-Proof Aluminum Construction & Smooth Bearings',
  'kualitas premium': 'Premium Quality',
  'tampilan profesional': 'Professional Clean Appearance',
  'anti karat dan tahan lama': 'Rust-Proof & Long-Lasting Durability',
  'plat dudukan menyesuaikan gelombang atap': 'Base Plate Adapts to Roof Corrugation',
  'turbin ventilator': 'Turbine Ventilator',
  'struktur lebih kokoh': 'Sturdier Structural Frame',
  'berlapis aluminium-zinc (az) 100': 'Aluminium-Zinc (AZ) 100 Coated',
  'ketebalan dan az pasti terjamin': 'Guaranteed Thickness & Certified AZ Coating',
  'material g.550 (tensile strength)': 'High Tensile Material G550 (550 MPa)',
  'profil memiliki rusuk pengaku': 'Reinforced Stiffener Rib Profile',
  'produk sudah mendapatkan rekomendasi haki': 'Product Backed by Official IPR / Patent Recognition',
  'memiliki software maxicad': 'Supported by MaxiCAD Engineering Software',
  'memiliki uji kekuatan tarik (lab)': 'Laboratory Tensile Strength Certified',
  'spangle/bunga baja nampak jelas': 'Visible Sparkling Spangle Crystal Coating',
  'kanal c': 'C-Channel Truss',
  'membuat genteng tidak mudah merosot': 'Prevents Tile Slippage with Sturdy Seating',
  'reng asimetris': 'Asymmetrical Batten',
  'shadow line': 'Shadow Line Profile',
  'efek shadow line 10x10 mm': '10x10 mm Architectural Reveal Effect',
  'mencegah retak rambut': 'Prevents Wall Perimeter Hairline Cracks',
  'lapisan baja zinium g550': 'High Tensile Zinium Steel G550',
  'rangka batang utama penggantung presisi': 'Precision Ceiling Main Runner Suspension Frame',
  'siku perimeter alternatif tanpa celah': 'Seamless Perimeter Wall Angle Alternative',
  'sekrup khusus papan partisi & plafon': 'Drywall & Ceiling Fastener Screw',
  'pita & pasta perapian sambungan': 'Joint Seaming Tape & Finishing Compound',
  'daya tampung air hujan lebih besar & optimal': 'Larger & Optimal Rainwater Runoff Capacity',
  'sambungan overlap rapat anti-bocor & anti-rembes': 'Watertight Overlap Seam Against Leaks & Seepage',
  'material baja zinium kuat, ringan & bebas karat': 'Strong, Lightweight & Rust-Free Zinium Steel',
  'pemasangan lebih praktis & cepat': 'Fast & Practical Installation',
  'jarak dan panjuang sesuai pesanan': 'Batten Spacing & Length Made to Order',
  'jarak dan panjang sesuai pesanan': 'Batten Spacing & Length Made to Order',
  'bahan yang ringan': 'Lightweight High Strength Material',
  'beragam pilihan warna': 'Wide Selection of Colors',
  'bubungan nok atap berpasir / polos': 'Stone-Coated / Smooth Ridge Cap',
  'bubungan nok setengah lingkaran': 'Semi-Circular Round Ridge Cap',
  'sekrup pengikat drywall / gypsum': 'Drywall / Gypsum Fastener Screw',
  'genteng cakra': 'Cakra Metal Tile',
  'bobot ekstra ringan, solusi wilayah gempa & lahan gambut': 'Ultra-Lightweight: Safest Solution for Seismic & Peatland Areas',
  'desain klasik dengan presisi interlocking kedap air': 'Classic Aesthetics with Precision Watertight Interlocking',
  'estetika tradisional elegan & perlindungan tahan karat': 'Elegant Traditional Aesthetics with Anti-Rust Protection',
  'genteng klasik': 'Classic Metal Tile',
  'finishing pasir batu alam peredam suara & penahan panas': 'Natural Stone Finish: Sound Damping & Heat Barrier',
  'profil cekungan besar dengan sambungan kedap air': 'Deep Valley Profile with Watertight Interlock Seams',
  'bentuk gelombang kokoh tahan beban & anti karat': 'Heavy-Duty Wave Ribs: High Load Capacity & Anti-Rust',
  'genteng rocky': 'Rocky Metal Tile',
  'cekungan ekstra besar, aliran air maksimal & cepat': 'Extra-Large Valleys: Fast & Maximum Water Runoff',
  'sambungan overlap rapat anti-bocor & anti-badai': 'Watertight Overlap Seam: Storm & Leak Proof',
  'profil gelombang mantap & baja ringan zinium prima': 'Robust Wave Profile & Premium Zinium Steel',
  'genteng tora - tora': 'Tora-Tora Metal Tile',
  'genteng tora-tora': 'Tora-Tora Metal Tile',
  'solusi penutup puncak sempurna untuk atap melengkung': 'Perfect Peak Enclosure Solution for Curved Roofs',
  'melindungi celah kubah dari air hujan & debu ekstrem': 'Protects Dome Gaps from Extreme Rain & Dust',
  'aplikasi puncak kubah rapi & bebas karat': 'Neat & Rust-Free Dome Peak Application',
  'model atap busur tanpa sambungan': 'Seamless Arched Roof Model',
  'nok atap lengkung': 'Curved Roof Ridge Cap',
  'desain melengkung aerodinamis memecah angin kencang': 'Aerodynamic Curved Design Breaks Strong Winds',
  'sambungan overlap rapat anti bocor & anti tempias': 'Tight Overlap Seam: Leak-Proof & Anti-Splash',
  'estetika lengkung modern & bebas karat': 'Modern Curved Aesthetics & Rust-Free Protection',
  'nok bulat': 'Round Ridge Cap',
  'profil lekukan cropping pas menutup puncak atap gelombang': 'Custom Cropped Profile Fits Corrugated Roof Peaks Exactly',
  'baja lapis zinium az100 tahan karat & bebas korosi': 'Zinium AZ100 Coated Steel: Anti-Rust & Corrosion-Free',
  'kerapatan maksimal menyesuaikan gelombang atap': 'Maximum Tightness Following Roof Wave Geometry',
  'plat penutup sudut & dinding samping': 'Corner Flashing & Side Wall Parapet Cap',
  'nok cropping': 'Cropping Ridge Cap'
,
  'sambungan overlap rapat & anti-bocor':
    'Watertight & Anti-Leak Overlap Seam'
}

// 2. Feature Descriptions
export const FEATURE_DESCS_EN: ProductTextMap = {
  'sesuai untuk bangunan dengan bentangan lebar dan landai (sudut kecil)':
    'Engineered for long-span structures and low-pitch roof designs without compromising structural integrity.',
  'sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup':
    'Interlocking capillary overlap system with sealed angle seams ensuring zero water penetration.',
  'sistem tumpangan (overlapping) yang saling mengunci sempurna dengan sudut tertutup':
    'Interlocking capillary overlap system with sealed angle seams ensuring zero water penetration.',
  'sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan':
    'Concealed fastening beneath the rib profile using secure clips, eliminating exterior hole leak risks.',
  'pemasangan cepat dengan hasil akhir rapi dan sejajar':
    'Rapid modular assembly ensuring a straight, uniform, and aesthetically clean roof surface.',
  'memberikan ketahanan tinggi terhadap kebocoran':
    'Engineered profile geometry provides superior protection against water seepage and wind-driven rain.',
  'dirancang kokoh menahan terpaan dan beban angin yang cukup kuat':
    'Aerodynamically robust design withstands severe tropical wind storms and suction pressures.',
  'memakai bahan yang berkualitas':
    'Manufactured using premium Zinium 55% Al-Zn steel providing up to 4x corrosion resistance over standard galvanized.',
  'menggunakan bahan zinium berkualitas tinggi yang tahan korosi dan karat':
    'High-grade Zinium material with sacrificial zinc-aluminium protection prevents rust and corrosion.',
  '> 14 m dapat menggunakan ros':
    'Roof sheets exceeding 14 meters can be rolled directly on the project jobsite with zero transport joints.',
  '> 14m dapat menggunakan ros':
    'Roof sheets exceeding 14 meters can be rolled directly on the project jobsite with zero transport joints.',
  'dilengkapi alur pengaman samping yang efektif mencegah air hujan merembes':
    'Side capillary groove blocks lateral water creep and capillary suction during heavy rainstorms.',
  '100% material baja anorganik yang tidak dapat dirusak rayap dan tidak merambatkan api':
    '100% inorganic steel structure totally immune to subterranean termites and non-combustible.',
  'diproduksi dengan mesin roll-forming berteknologi modern berstandar sni':
    'Fabricated with precision high-speed roll forming technology adhering to stringent SNI standards.',
  'bobot ringan mengurangi beban struktur bangunan namun tetap memiliki kekuatan tarik tinggi':
    'Significantly reduces structural dead load while maintaining high tensile yield strength (G550).',
  'memungkinkan jarak gording reng lebih lebar sehingga menghemat biaya konstruksi':
    'Permits wider purlin and batten spans to cut total framing costs and installation time.',
  'material baja lapis yang 100% dapat didaur ulang dan mendukung green building':
    'Fully recyclable coated steel supporting sustainable Green Building Council criteria.',
  'didukung sertifikasi resmi sni dan jaminan mutu dari produsen kencana':
    'Certified under official Indonesian National Standards (SNI) with manufacturer quality warranty.',
  'mengurangi rambatan radiasi panas dan meredam kebisingan air hujan':
    'Reflects thermal solar radiation and dampens raindrop acoustics for maximum indoor comfort.',
  'dimensi seragam mempermudah tukang mencapai hasil akhir yang sempurna':
    'Uniform factory tolerances guarantee rapid, plumb, and hassle-free contractor installation.',
  'mampu menahan beban injak pekerja saat instalasi dan beban genteng penutup':
    'Reinforced ribs resist construction foot traffic and heavy tile loads without denting.',
  'profil kaku dengan rusuk pengaku mencegah lendutan pada plafon dan partisi':
    'Embossed stiffeners eliminate structural deflection, ensuring permanently flat ceilings and walls.',
  'rusuk pengaku emboss kencana meningkatkan daya dukung beban kuda-kuda':
    'Patented KENCANA emboss ribs dramatically increase moment capacity and truss load stability.',
  'tahan karat, tidak memuai dan tidak lapuk dimakan usia':
    'Rust-resistant, thermal expansion stable, and durable against rot and environmental decay.',
  'finishing cat premium dengan daya rekat tinggi tahan pudar sinar uv':
    'Premium fluoropolymer / silicone polyester coating resistant to harsh tropical UV fading.'
,
  'terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.': 'Fabricated from premium lightweight steel with protective coating engineered to endure intense heat, tropical rain, and high humidity.',
  'desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap': 'Innovative profile geometry that prevents capillary action and stops water from entering through roof seams.',
  'hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan anda': 'Available in diverse elegant color choices tailored to your architectural building aesthetics.',
  'memakai bahan yang berkualitas yang tidak mudah berkarat': 'Constructed from certified high-grade Zinium steel offering superior rust and corrosion resistance.',
  'fleksibilitas radius dan sudut lengkungan presisi sesuai kebutuhan arsitektural proyek': 'Custom radius and curve angle flexibility manufactured precisely to jobsite architectural requirements.',
  'sekrup sds anti karat untuk mengikat lidah panel airclad ke rangka sub-girt hollow baja ringan secara kokoh.': 'Anti-corrosion SDS screws that secure Airclad tongue panels firmly to lightweight steel sub-girt framing.',
  'sekrup sds berderat tajam dengan washer epdm untuk mengikat kencang pada rangka lengkung tanpa rembesan air.': 'Sharp-threaded SDS screws with EPDM washers providing watertight grip on curved roof frames without leaks.',
  'lembaran atap tidak mengalami pelubangan( boltless ) sehingga memberikan penampilan yang indah dan 100% bebas bocor.': 'Roof sheets are never pierced (Boltless), ensuring a clean architectural finish and 100% leak-proof reliability.',
  'terdapat profil pengunci pada bibir overlapping yang mengunci rapat lembaran atap secara presisi.': 'Engineered with integrated locking ribs on the overlapping seam that lock adjacent sheets tightly together.',
  'sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan fixing strap yang kokoh.': 'Concealed fastening hidden beneath the rib profile using heavy-duty high-tensile fixing straps.',
  'memberikan ketahanan tinggi terhadap kebocoran air hujan deras dan rembesan tampias angin samping.': 'Delivers superior watertight resistance against heavy tropical downpours and lateral wind-driven splash.',
  '>14 m dapat menggunakan fasilitas roll on site (ros) langsung di lokasi proyek tanpa sambungan memanjang.': 'Lengths exceeding 14 meters can be rolled directly on the project jobsite with zero longitudinal joints.',
  'sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.': 'Concealed fixing strap system holds sheets securely across the entire span, verified storm suction safe.',
  'bebas dari risiko sekrup luar yang berkarat, menghemat biaya perbaikan dan pemeliharaan atap jangka panjang.': 'Free from exposed exterior screws that rust over time, cutting roof maintenance and repair costs.',
  'klip snap-lock tersembunyi khusus dari baja zinium mutu tinggi untuk menjepit sayap lembaran atap secara presisi tanpa sekrup tembus.': 'Dedicated concealed snap-lock clip made from high-tensile Zinium steel to clamp roof sheet flanges without screws.',
  'sekrup pengebor mandiri kualitas tinggi berlapisan anti karat untuk mengikat modul fixing snap ke gording rangka atap secara kokoh.': 'High-grade self-drilling screws with corrosion coating to secure snap fixing modules firmly to roof purlins.',
  'baut berprofil kepala tipis rata yang menjamin tidak timbul tonjolan ganjalan di balik sayap atap saat lembaran ecosnap dikancingkan.': 'Low-profile flat-head wafer screws ensuring zero interference beneath standing seam flanges when snapped in place.',
  'jarak dan panjang sesuai pesanan': 'Batten spacing and sheet length tailored to project order specifications.',
  '>14 m dapat menggunakan ros': 'Lengths >14 M can be rolled on site via Roll On Site (ROS) facility.',
  'aliran pembuangan limpasan air hujan lebih optimal': 'Higher rainwater runoff discharge capacity preventing ponding and overflow.',
  'baut sds pengikat gording berlapisan pelindung cuaca dengan ring karet sintetis epdm anti getas untuk tumpuan atap kokoh.': 'Weather-coated purlin SDS screws with non-brittle synthetic EPDM washers for sturdy, leak-free roof fastening.',
  'profil atap 10 gelombang kencana dengan lebar efektif 760 mm untuk bangunan industri dan komersial bentang luas.': 'KENCANA 10-wave roof profile with 760 mm effective coverage engineered for large industrial and commercial buildings.',
  '12 rusuk gelombang mendistribusikan beban secara merata dan meningkatkan kekuatan lentur lembaran atap.': '12 corrugated ribs distribute dead and live loads uniformly while significantly boosting sheet stiffness.',
  'alur kapiler ganda pada overlapping mencegah air meresap masuk meski terpaan angin badai kencang.': 'Double capillary grooves at overlaps prevent water seepage even under severe windstorm pressure.',
  'kemiringan gelombang yang landai namun tajam mengalirkan air hujan deras secara cepat tanpa menggenang.': 'Optimized crest-and-valley angles drain heavy downpours rapidly without stagnant water accumulation.',
  'baut sds pengunci sambungan tumpangan samping antar lembaran atap agar sambungan tidak menganga.': 'Lap-stitching SDS screws that lock lateral sheet overlaps tightly to prevent seam gaping.',
  'profil atap 12 gelombang ekstra lebar 930 mm kencana untuk kecepatan pemasangan bangunan industri.': 'Extra-wide 930 mm 12-wave KENCANA roof profile maximizing installation speed on industrial projects.',
  '9 rusuk gelombang simetris kaku menahan beban injak teknisi dan beban air hujan lebat secara prima.': '9 rigid symmetrical ribs withstand contractor foot traffic and heavy rainwater loads exceptionally.',
  'alur kapiler samping yang rapat mencegah perembesan air akibat gaya kapilaritas antar lembaran.': 'Snug side capillary grooves block lateral water seepage caused by capillary suction between sheets.',
  'profil atap 9 gelombang rapat kencana dengan lebar efektif 680 mm untuk distribusi beban dan air merata.': 'Dense 9-wave KENCANA roof profile with 680 mm effective coverage for balanced load and water distribution.',
  'teknologi roll-forming crimping presisi tinggi menghasilkan radius lengkungan atap kanopi yang mulus.': 'High-precision crimp roll-forming technology produces seamless, smooth curved canopy roof arches.',
  'profil bermotif lekukan bunga dekoratif memberikan aksen modern yang mempercantik fasad eksterior.': 'Decorative floral motif profile delivers modern architectural accents that elevate exterior facades.',
  'sistem interlocking sayap lembaran saling mengunci dengan rapat, aman dari tempias air hujan deras.': 'Flange interlocking system locks tightly together, shielding canopies from splashing rainwater.',
  'dilengkapi alur kapiler pengaman yang mencegah air hujan merembes masuk melalui sambungan samping.': 'Equipped with capillary safety grooves preventing rainwater from creeping through lateral seams.',
  'rusuk gelombang setinggi 30 mm memberikan ruang tampung pembuangan air hujan sangat luas.': '30 mm high rib crests provide generous drainage cross-section for maximum rainwater discharge.',
  'sistem klip concealed fixing menjepit rusuk atap dari bawah lembaran, bebas dari risiko bocor lubang baut.': 'Concealed clip system clamps roof ribs from underneath, completely free from screw-hole leak risks.',
  'profil atap boltless trimlock 760 kencana dengan sistem tumpangan tersembunyi bebas lubang baut.': 'KENCANA Trimlock 760 boltless roof profile with concealed fastener system eliminating screw holes.',
  'sistem klip pengunci fixing strap menjepit rusuk tanpa melubangi lembaran atap, menjamin bebas bocor 100%.': 'Fixing strap clip locking system clamps ribs without piercing roof sheets, guaranteeing 100% leak-proof performance.',
  'profil gelombang trapesium dengan alur pengaman anti bocor ganda untuk bangunan bentangan luas.': 'Trapezoidal wave profile with dual anti-leak safety grooves engineered for large-span structures.',
  'lebar efektif 1060 mm mempercepat pemasangan dan meminimalkan sambungan lateral lembaran atap.': '1060 mm effective width speeds up assembly and minimizes lateral lap joints across roof expanses.',
  'profil kurva bulat sinusoidal memberikan estetika klasik yang luwes serta kekuatan lentur merata.': 'Sinusoidal round curve profile offers classic timeless aesthetics with uniform flexural strength.',
  'rusuk gelombang 30 mm dengan penguat garis longitudinal di bidang bawah memberikan kekakuan prima.': '30 mm rib waves with center longitudinal stiffening beads deliver superior structural rigidity.',
  'profil 5 gelombang terpopuler kencana dengan alur pengaman anti bocor teruji untuk berbagai jenis atap.': 'KENCANA\'s most popular 5-wave roof profile with proven anti-leak safety grooves for versatile applications.',
  'dinding ganda berongga upvc mengisolasi panas matahari dan meredam kebisingan air hujan secara alami.': 'Twin-wall hollow uPVC effectively blocks solar heat radiation and naturally dampens raindrop acoustics.',
  'bentang sayap 350 mm dengan sudut segitiga fleksibel untuk menutup puncak atap spandek secara rapat.': '350 mm wide wing span with universal triangular angle to seal corrugated roof peaks tightly.',
  'profil tekukan presisi mengikuti alur gelombang genteng metal kencana untuk hasil bubungan rapi.': 'Precision contour bend matching Kencana metal tile geometry for clean, watertight peak flashings.',
  'profil trapesium kokoh special profile cap (spc) dengan rusuk pengaku ekstra untuk puncak atap industri.': 'Sturdy trapezoidal Special Profile Cap (SPC) with reinforced stiffeners for industrial roof peaks.',
  'sistem sudu lengkung aerodinamis berputar otomatis memanfaatkan hembusan angin alami tanpa listrik.': 'Aerodynamic curved vane system rotates automatically using ambient wind breeze without electricity.',
  'profil kanal c ber-emboss kencana dengan kekuatan tarik tinggi g550 untuk rangka kuda-kuda utama.': 'Embossed KENCANA C-Channel with high tensile strength G550 for primary roof truss framing.',
  'profil reng asimetris kencana memberikan dudukan genteng yang stabil dan cengkeraman sekrup kokoh.': 'KENCANA asymmetrical batten profile provides stable tile seating and firm screw bite.',
  'profil z shadow line 10x10 mm menciptakan celah tali air perimeter plafon yang rapi dan bebas retak.': 'Z-shaped 10x10 mm shadow line profile creates clean perimeter ceiling reveals free from hairline cracks.',
  'profil genteng multi-gelombang simetris berdaya alir tinggi dengan pilihan finishing berpasir atau warna.': 'Multi-wave symmetrical tile profile with high drainage capacity in stone-coated or color finishes.',
  'profil genteng klasik tradisional berbobot ringan 1/10 genteng beton, ideal untuk wilayah rawan gempa.': 'Traditional classic tile profile weighing only 1/10 of concrete tiles, ideal for seismic zones.',
  'lapisan taburan pasir batu alam alami meredam suara hujan deras dan menahan sengatan radiasi panas.': 'Natural stone granule coating actively dampens heavy rain impact noise and shields against solar heat.',
  'cekungan gelombang ekstra besar setinggi 25 mm memberikan kapasitas debit aliran air hujan tertinggi.': 'Extra-large 25 mm deep wave valleys provide the highest rainwater discharge volume in its class.',
  'profil lekukan crimping presisi menutup celah puncak atap busur lengkung tanpa perlu ditekuk manual.': 'Precision crimped contour seals curved roof peaks without requiring forced manual bending on site.',
  'profil setengah lingkaran elegan memecah angin kencang di puncak bubungan serta menutup celah rapat.': 'Elegant semi-circular profile breaks wind gusts at ridge peaks while sealing gaps watertight.',
  'lekukan cropping presisi mengikuti kontur gelombang atap industri untuk perlindungan bebas celah.': 'Precision cropped contours follow industrial roof wave ribs for gapless peak protection.',
  'baut sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording tanpa merusak lembaran.': 'Sharp-threaded SDS screws with EPDM washers to fasten tightly to purlins without damaging sheets.',
  'peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu ruangan serta meredam suara hujan.': 'Double-sided aluminium bubble foil insulation to maintain comfortable indoor temperature and dampen rain noise.',
  'sekrup sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording tanpa merusak lembaran.': 'Sharp-threaded SDS screws with EPDM washers to fasten tightly to purlins without damaging sheets.',
  'sekrup sds berderat tajam dengan washer epdm untuk mengikat kencang pada rangka kanopi tanpa rembesan air.': 'Sharp-threaded SDS screws with EPDM washers to fasten tightly to canopy frames without water seepage.',
  'pemasangan cepat, mudah dan efisien': 'Fast, easy, and efficient modular installation.',
  'sekrup pengebor mandiri bersertifikasi dengan lapisan anti karat ruspert untuk mengikat klip trimlock ke purlin gording.': 'Certified self-drilling screws with Ruspert anti-corrosion coating to secure Trimlock clips to purlins.',
  'peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan pabrik serta meredam suara hujan.': 'Double-sided aluminium bubble foil insulation to maintain cool factory room temperature and dampen rain noise.',
  'sistem penjepitan dari bahan baja': 'High-tensile steel clamping system.',
  'self drilling screw (sds), juga disebut sekrup tek, mirip dengan sekrup lembaran logam, tetapi dengan ujung': 'Self Drilling Screw (SDS), also called TEK screw, engineered for quick, firm sheet metal fastening.',
  'baut yang memiliki kepala datar dengan permukaan sedikit melebar ini dirancang untuk mengencangkan berbagai jenis bahan, terutama logam tipis, lembaran logam, atap, dan rangka kayu.': 'Flat-head bolt with a wide surface designed to fasten sheet metal, roofing, and framing tightly.',
  'menyediakan daya cengkram lebih kuat serta tampilan rapi dan modern': 'Provides stronger grip strength as well as a neat, modern visual appearance.',
  'memudahkan instalasi dan menghemat waktu serta biaya tenaga kerja': 'Simplifies installation, saving labor time and construction costs.',
  'baut sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording rangka atap tanpa merusak lembaran.': 'Sharp-threaded SDS screws with EPDM washers for secure purlin fastening without damaging sheets.',
  'produk dapat melengkung (tanpa proses crimping) dengan minimal panjang 10 meter': 'Product can naturally curve (without crimping) with a minimum length of 10 meters.',
  'sekrup pengebor mandiri bersertifikat dilengkapi washer ring karet sintetis epdm elastis tahan cuaca tropis pencegah rembesan air baut.': 'Certified self-drilling screws with elastic EPDM synthetic rubber washers resisting tropical weather to prevent leaks.',
  'baut jahit pengikat antar rusuk tumpangan (overlapping) samping untuk mencegah perenggangan akibat getaran angin.': 'Stitching screws that secure lateral rib overlaps, preventing seam separation caused by wind vibrations.',
  'peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gudang/pabrik serta meredam suara hujan deras.': 'Double-sided aluminium bubble foil insulation to keep warehouses cool and dampen heavy rain noise.',
  'terdapat profil pengunci pada bibir overlapping': 'Features an integrated locking rib on the overlapping seam.',
  'baut sds berkualitas tinggi berpelapis anti karat dilengkapi washer epdm elastis anti bocor untuk mengikat puncak rusuk ke gording rangka.': 'High-grade anti-corrosion SDS screws with elastic EPDM washers to fasten rib crests to framing purlins.',
  'peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gedung/pabrik serta meredam suara hujan.': 'Double-sided aluminium bubble foil insulation to maintain cool building temperatures and muffle rain noise.',
  'memiliki design gelombang yang elegan dan terkesan halus': 'Features an elegant, smoothly contoured wave design.',
  'teruji aman terhadap beban hisap angin badai dan kondisi cuaca ekstrem.': 'Tested safe against storm suction loads and extreme weather conditions.',
  'baut sds berderat tajam dengan washer karet sintetis epdm elastis untuk mengikat puncak gelombang ke reng tanpa kebocoran.': 'Sharp-threaded SDS screws with elastic EPDM washers to fasten wave crests to battens without leakage.',
  'sekrup sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording rangka atap tanpa rembesan.': 'Sharp-threaded SDS screws with EPDM washers to securely fasten to purlins without seepage.',
  'peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu gudang/pabrik serta meredam suara hujan.': 'Double-sided aluminium bubble foil insulation to keep warehouse/factory temperatures comfortable and reduce rain noise.',
  'putih doff penolak panas maksimal': 'Matte White for Maximum Solar Heat Rejection',
  'biru doff sejuk estetik': 'Matte Blue for Aesthetic Cool Comfort',
  'mudah dipasangan dan ramah lingkungan': 'Easy to install and environmentally friendly.',
  'meredam panas sinar matahari menjaga ruangan tetap sejuk': 'Reflects solar heat, keeping indoor spaces cool.',
  'memberikan ketahanan tinggi terhadap kebocoran air hujan': 'Provides high resistance against rainwater leakage.',
  'kapasitas aliran air maksimal untuk curah hujan tinggi': 'Kapasitas aliran air maksimal untuk curah hujan tinggi',
  'sekrup sds anti karat dilengkapi topi pelindung seal karet upvc kedap air untuk mencegah celah pada lubang sekrup.': 'Sekrup SDS anti karat dilengkapi topi pelindung seal karet uPVC kedap air untuk mencegah celah pada lubang sekrup.',
  'dengan bentang sayap 350 mm dan tinggi puncak 120 mm, nok standar kencana dapat menyesuaikan berbagai sudut kemiringan atap (15° hingga 45°), memberikan penutupan bubungan yang kedap dan serbaguna.': 'Dengan bentang sayap 350 mm dan tinggi puncak 120 mm, Nok Standar KENCANA dapat menyesuaikan berbagai sudut kemiringan atap (15° hingga 45°), memberikan penutupan bubungan yang kedap dan serbaguna.',
  'melindungi loteng dan plafon bangunan dari rembesan air hujan lebat disertai angin, sekaligus mencegah serangga dan hewan kecil bersarang di puncak atap.': 'Melindungi loteng dan plafon bangunan dari rembesan air hujan lebat disertai angin, sekaligus mencegah serangga dan hewan kecil bersarang di puncak atap.',
  'lapisan zinium memberikan perlindungan jangka panjang terhadap karat dan korosi asam hujan di wilayah tropis indonesia.': 'Lapisan Zinium memberikan perlindungan jangka panjang terhadap karat dan korosi asam hujan di wilayah tropis Indonesia.',
  'terbuat dari baja ringan bj. las g550 dengan kekuatan tarik minimal 550 mpa, memberikan daya tahan ekstra terhadap beban dan benturan.': 'Terbuat dari baja ringan Bj. LAS G550 dengan kekuatan tarik minimal 550 MPa, memberikan daya tahan ekstra terhadap beban dan benturan.',
  'bobot yang ringan memudahkan pemasangan serta mengurangi beban pada struktur rangka atap.': 'Lightweight structure facilitates easy assembly and reduces roof framing dead load.',
  'diproduksi dengan teknologi modern untuk hasil yang presisi, rapi': 'Manufactured with advanced technology for high precision and clean, plumb results.',
  'dirancang untuk menghadapi panas terik, hujan deras, dan kelembapan tinggi tanpa mengurangi kualitas dan daya tahannya.': 'Engineered to withstand intense tropical sun, torrential rains, and high humidity without degrading.',
  'menambah kesan elegan pada atap rumah anda': 'Adds an elegant, sophisticated touch to your residential roof facade.',
  'dilengkapi dengan pelapis aluminium seng yang melindungi dari korosi.': 'Equipped with aluminum-zinc protective coating providing multi-decade corrosion defense.',
  'profil atap gelombang simetris 1000 mm yang umum dipadukan dengan nok standart.': 'Profil atap gelombang simetris 1000 mm yang umum dipadukan dengan Nok Standart.',
  'atap 5 gelombang dengan alur pengaman anti kebocoran tinggi.': 'Atap 5 gelombang dengan alur pengaman anti kebocoran tinggi.',
  'sekrup pengunci nok pada gelombang atap dengan washer karet epdm elastis tahan panas.': 'Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers preventing leaks.',
  'bentuk sudut dan sayap nok yang disesuaikan secara akurat dengan kemiringan atap genteng metal, memberikan kerapatan sempurna pada pertemuan puncak serta jurai luar bangunan hunian.': 'Bentuk sudut dan sayap nok yang disesuaikan secara akurat dengan kemiringan atap genteng metal, memberikan kerapatan sempurna pada pertemuan puncak serta jurai luar bangunan hunian.',
  'mencegah air hujan angin menerobos ke bagian bawah rangka atap sekaligus mempercantik garis estetika arsitektur mahkota atap bangunan anda.': 'Mencegah air hujan angin menerobos ke bagian bawah rangka atap sekaligus mempercantik garis estetika arsitektur mahkota atap bangunan Anda.',
  'menyatu rapi dengan garis lekuk genteng metal menghadirkan mahkota atap hunian yang kokoh, elegan, dan tahan bocor seumur bangunan.': 'Menyatu rapi dengan garis lekuk genteng metal menghadirkan mahkota atap hunian yang kokoh, elegan, dan tahan bocor seumur bangunan.',
  'genteng metal tradisional dengan profil gelombang anggun dan bobot ekstra ringan.': 'Genteng metal tradisional dengan profil gelombang anggun dan bobot ekstra ringan.',
  'genteng metal berpasir alami peredam bising hujan lebat dan penahan panas surya.': 'Genteng metal berpasir alami peredam bising hujan lebat dan penahan panas surya.',
  'baut pengikat nok pada reng baja ringan dengan ring washer karet epdm elastis anti bocor.': 'Baut pengikat nok pada reng baja ringan dengan ring washer karet EPDM elastis anti bocor.',
  'profil tekukan spc (special profile cap) memberikan momen inersia yang tinggi sehingga lembaran nok tidak mudah melengkung atau bergetar saat diterpa angin kencang.': 'Profil tekukan SPC (Special Profile Cap) memberikan momen inersia yang tinggi sehingga lembaran nok tidak mudah melengkung atau bergetar saat diterpa angin kencang.',
  'menutup celah di puncak atap secara rapat dan kuat, menjaga area bawah atap tetap kering, bersih, dan bebas bocor.': 'Menutup celah di puncak atap secara rapat dan kuat, menjaga area bawah atap tetap kering, bersih, dan bebas bocor.',
  'profil tekukan khusus spc meningkatkan daya tahan terhadap benturan dan getaran angin tanpa risiko berkarat.': 'Profil tekukan khusus SPC meningkatkan daya tahan terhadap benturan dan getaran angin tanpa risiko berkarat.',
  'atap gelombang simetris 1000 mm yang sangat cocok menggunakan nok spc.': 'Atap gelombang simetris 1000 mm yang sangat cocok menggunakan Nok SPC.',
  'baut pengunci nok pada gelombang atap dengan washer karet epdm elastis tahan panas.': 'Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers.',
  'zinium natural spangle': 'Zinium Natural Spangle',
  'charcoal black': 'Charcoal Black',
  'solid white': 'Solid White',
  'bekerja secara otomatis memanfaatkan perbedaan tekanan termal (thermosiphon) dan hembusan angin luar untuk memutar sirip turbin, mengeluarkan hawa panas dan polutan udara secara terus menerus.': 'Bekerja secara otomatis memanfaatkan perbedaan tekanan termal (thermosiphon) dan hembusan angin luar untuk memutar sirip turbin, mengeluarkan hawa panas dan polutan udara secara terus menerus.',
  'membantu meningkatkan produktivitas kerja dengan menciptakan lingkungan kerja pabrik atau gudang yang sejuk, kering, dan bebas dari pengap.': 'Membantu meningkatkan produktivitas kerja dengan menciptakan lingkungan kerja pabrik atau gudang yang sejuk, kering, dan bebas dari pengap.',
  'material aluminium tahan cuaca dengan sistem putaran bearing kedap debu dan air, berputar hening tanpa suara bising.': 'Material aluminium tahan cuaca dengan sistem putaran bearing kedap debu dan air, berputar hening tanpa suara bising.',
  'terbuat dari material berkualitas tinggi yang kuat, kokoh, dan presisi untuk hasil pemasangan yang sempurna.': 'Terbuat dari material berkualitas tinggi yang kuat, kokoh, dan presisi untuk hasil pemasangan yang sempurna.',
  'ukuran yang akurat dan konsisten memastikan pemasangan lebih mudah dan rapi tanpa celah.': 'Ukuran yang akurat dan konsisten memastikan pemasangan lebih mudah dan rapi tanpa celah.',
  'dirancang untuk mempermudah proses instalasi plafon, cocok untuk berbagai jenis proyek konstruksi.': 'Dirancang untuk mempermudah proses instalasi plafon, cocok untuk berbagai jenis proyek konstruksi.',
  'finishing halus dan rapi memberikan kesan lebih estetik dan premium pada hasil akhir pemasangan.': 'Finishing halus dan rapi memberikan kesan lebih estetik dan premium pada hasil akhir pemasangan.',
  'plat penyesuai lekuk gelombang atap spandek untuk dudukan pangkon turbin yang rata dan kedap air.': 'Plat penyesuai lekuk gelombang atap spandek untuk dudukan pangkon turbin yang rata dan kedap air.',
  'baut pengunci pangkon turbin pada gording baja dengan washer karet epdm elastis anti bocor.': 'Baut pengunci pangkon turbin pada gording baja dengan washer karet EPDM elastis anti bocor.',
  'sesuai uu sni no. 8399 2017': 'Sesuai UU SNI NO. 8399 2017',
  'sudah memiliki sni bjlas 4096:2007/2019': 'Sudah memiliki SNI BjLAS 4096:2007/2019',
  'sehingga kekuatan produk lebih kuat dan kokoh': 'Sehingga kekuatan produk lebih kuat dan kokoh',
  'desain profil inovatif yang resmi bersertifikat haki': 'Desain profil inovatif yang resmi bersertifikat HAKI',
  'untuk perhitungan struktur rangka dan beban': 'Untuk perhitungan struktur rangka dan beban',
  'teruji laboratorium independen untuk memastikan kekuatan tarik maksimal': 'Teruji laboratorium independen untuk memastikan kekuatan tarik maksimal',
  'kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal': 'Kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal',
  'material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi': 'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
  'self drilling screw (sds),juga disebut sekrup tek, mirip dengan sekrup lembaran logam, tetapi dengan ujung ‘model mata bor’ yang mengebor sendiri lubang pilotnya.': 'Self Drilling Screw (SDS),juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung ‘model mata bor’ yang mengebor sendiri lubang pilotnya.',
  'menghasilkan celah estetis 1 cm seragam di sekeliling ruangan, menciptakan kesan plafon melayang yang modern dan minimalis.': 'Menghasilkan celah estetis 1 cm seragam di sekeliling ruangan, menciptakan kesan plafon melayang yang modern dan minimalis.',
  'mengeliminir pertemuan langsung antara papan gypsum dengan dinding acian, mencegah retak rambut pada sambungan perimeter akibat getaran atau pergerakan struktur.': 'Mengeliminir pertemuan langsung antara papan gypsum dengan dinding acian, mencegah retak rambut pada sambungan perimeter akibat getaran atau pergerakan struktur.',
  'terbuat dari baja lapis aluminium-zinc berdaya tahan tinggi yang tidak memuai, anti lapuk, dan tahan korosi dalam kelembaban tinggi.': 'Terbuat dari baja lapis aluminium-zinc berdaya tahan tinggi yang tidak memuai, anti lapuk, dan tahan korosi dalam kelembaban tinggi.',
  'batang hollow pengaku dan pembagi jarak rangka plafon yang disambung secara presisi ke bibir shadow line.': 'Batang hollow pengaku dan pembagi jarak rangka plafon yang disambung secara presisi ke bibir Shadow Line.',
  'siku penumpu perimeter dinding untuk bagian ruangan atau area plafon yang tidak menggunakan celah tali air.': 'Siku penumpu perimeter dinding untuk bagian ruangan atau area plafon yang tidak menggunakan celah tali air.',
  'sekrup berkepala bugle tajam dengan black phosphated coating, mengikat kuat papan gypsum ke rangka tanpa meleset.': 'Sekrup berkepala bugle tajam dengan black phosphated coating, mengikat kuat papan gypsum ke rangka tanpa meleset.',
  'pita kertas berpori dan compound kompon perata untuk menyempurnakan pertemuan batas gypsum dan celah shadow line.': 'Pita kertas berpori dan compound kompon perata untuk menyempurnakan pertemuan batas gypsum dan celah shadow line.',
  'memiliki banyak gelombang simetris yang memperkuat kekakuan lembaran genteng dalam menampung debit curah hujan deras tropis dan mencegah terjadinya luapan air.': 'Memiliki banyak gelombang simetris yang memperkuat kekakuan lembaran genteng dalam menampung debit curah hujan deras tropis dan mencegah terjadinya luapan air.',
  'dilengkapi alur kapiler interlocking presisi tinggi pada bagian sambungan samping, memastikan tidak ada celah air merembes bahkan saat diterpa angin kencang.': 'Dilengkapi alur kapiler interlocking presisi tinggi pada bagian sambungan samping, memastikan tidak ada celah air merembes bahkan saat diterpa angin kencang.',
  'dibuat dengan bahan dasar baja lapis zinium berkekuatan tinggi yang tahan terhadap cuaca ekstrem serta tidak membebani struktur konstruksi atap bangunan.': 'Dibuat dengan bahan dasar baja lapis Zinium berkekuatan tinggi yang tahan terhadap cuaca ekstrem serta tidak membebani struktur konstruksi atap bangunan.',
  'aliran pembuangan limpasan air hujan lebih optimal mencegah genangan dan luapan.': 'Aliran pembuangan limpasan air hujan lebih optimal mencegah genangan dan luapan.',
  'bobot yang lebih ringan memudahkan pemasangan': 'Bobot yang lebih ringan memudahkan pemasangan',
  'jarak dan panjang dapat disesuaikan dengan kebutuhan rangka atap': 'Jarak dan panjang dapat disesuaikan dengan kebutuhan rangka atap',
  'bobot ekstra ringan mengurangi beban mati struktur rangka bangunan.': 'Bobot ekstra ringan mengurangi beban mati struktur rangka bangunan.',
  'tersedia beragam pilihan warna elegan yang selaras dengan konsep hunian.': 'Tersedia beragam pilihan warna elegan yang selaras dengan konsep hunian.',
  'penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng cakra dari tempias air.': 'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Cakra dari tempias air.',
  'pilihan nok melengkung aerodinamis memberikan kesan atap klasik tradisional yang rapi dan elegan.': 'Pilihan nok melengkung aerodinamis memberikan kesan atap klasik tradisional yang rapi dan elegan.',
  'sekrup ini biasanya memiliki ulir yang lebih dalam dan titik yang tajam, serta seringkali dilapis fosfat untuk mencegah korosi.': 'Sekrup ini biasanya memiliki ulir yang lebih dalam dan titik yang tajam, serta seringkali dilapis fosfat untuk mencegah korosi.',
  'dengan berat hanya 1/10 dari genteng beton atau keramik konvensional, genteng klasik kencana meringankan beban konstruksi bangunan secara signifikan, menjadikannya sangat aman untuk struktur di zona rawan gempa maupun tanah gambut.': 'Dengan berat hanya 1/10 dari genteng beton atau keramik konvensional, Genteng Klasik KENCANA meringankan beban konstruksi bangunan secara signifikan, menjadikannya sangat aman untuk struktur di zona rawan gempa maupun tanah gambut.',
  'menggabungkan keindahan lekuk atap tradisional nusantara dengan keandalan teknologi pelipatan baja modern dan alur kapiler samping yang memutus rembesan air hujan akibat daya hisap kapilaritas.': 'Menggabungkan keindahan lekuk atap tradisional Nusantara dengan keandalan teknologi pelipatan baja modern dan alur kapiler samping yang memutus rembesan air hujan akibat daya hisap kapilaritas.',
  'hadir dengan lekukan khas genteng tradisional nusantara berpadu baja lapis seng-aluminium kualitas prima yang anti bocor dan tahan korosi puluhan tahun.': 'Hadir dengan lekukan khas genteng tradisional nusantara berpadu baja lapis seng-aluminium kualitas prima yang anti bocor dan tahan korosi puluhan tahun.',
  'penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng klasik dari tempias air.': 'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Klasik dari tempias air.',
  'lapisan butiran batu alam alami yang terikat kuat pada permukaan baja zinium secara efektif mereduksi kebisingan rintik hujan lebat tropis serta menahan radiasi panas matahari, membuat ruangan di bawahnya jauh lebih sejuk dan hening.': 'Lapisan butiran batu alam alami yang terikat kuat pada permukaan baja Zinium secara efektif mereduksi kebisingan rintik hujan lebat tropis serta menahan radiasi panas matahari, membuat ruangan di bawahnya jauh lebih sejuk dan hening.',
  'kombinasi lekukan gelombang yang mampu menampung debit air hujan berkapasitas tinggi serta sistem overlap dengan alur kapiler ganda menjamin atap bebas rembesan dan tidak bocor dalam kondisi cuaca paling ekstrem sekalipun.': 'Kombinasi lekukan gelombang yang mampu menampung debit air hujan berkapasitas tinggi serta sistem overlap dengan alur kapiler ganda menjamin atap bebas rembesan dan tidak bocor dalam kondisi cuaca paling ekstrem sekalipun.',
  'struktur profil berkarakter kuat memberikan ketahanan terhadap beban lentur dan benturan, dilapisi zinium berkualitas tinggi yang anti karat.': 'Struktur profil berkarakter kuat memberikan ketahanan terhadap beban lentur dan benturan, dilapisi Zinium berkualitas tinggi yang anti karat.',
  'penutup bubungan genteng metal dengan taburan pasir batu alam yang serasi dan menutup rapat titik temu atap dari tempias air.': 'Penutup bubungan genteng metal dengan taburan pasir batu alam yang serasi dan menutup rapat titik temu atap dari tempias air.',
  'memiliki profil lengkung gelombang dengan kedalaman 25 mm, genteng tora-tora kencana memberikan kapasitas tampung dan laju alir air hujan terbesar untuk mencegah luapan air pada bidang atap luas di musim hujan tropis.': 'Memiliki profil lengkung gelombang dengan kedalaman 25 mm, Genteng Tora-Tora KENCANA memberikan kapasitas tampung dan laju alir air hujan terbesar untuk mencegah luapan air pada bidang atap luas di musim hujan tropis.',
  'desain alur kapiler interlocking presisi tinggi pada sambungan samping menahan tekanan angin kencang sekaligus menghentikan penetrasi air kapiler, menjadikan atap hunian terlindungi sempurna.': 'Desain alur kapiler interlocking presisi tinggi pada sambungan samping menahan tekanan angin kencang sekaligus menghentikan penetrasi air kapiler, menjadikan atap hunian terlindungi sempurna.',
  'kombinasi lekuk gelombang dalam yang kokoh dengan baja paduan zinium memberikan kekuatan mekanis tinggi sekaligus perlindungan terhadap karat.': 'Kombinasi lekuk gelombang dalam yang kokoh dengan baja paduan Zinium memberikan kekuatan mekanis tinggi sekaligus perlindungan terhadap karat.',
  'penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng tora-tora dari tempias air.': 'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Tora-Tora dari tempias air.',
  'dibuat dengan teknologi crimping presisi tinggi, nok atap lengkung dirancang khusus untuk mengikuti lekukan bidang atap busur tanpa perlu dipaksa atau ditekuk manual di lapangan, menjamin hasil rapi dan kedap air.': 'Dibuat dengan teknologi crimping presisi tinggi, Nok Atap Lengkung dirancang khusus untuk mengikuti lekukan bidang atap busur tanpa perlu dipaksa atau ditekuk manual di lapangan, menjamin hasil rapi dan kedap air.',
  'memberikan perlindungan optimal pada puncak kubah dan kanopi lengkung dari terpaan angin badai dan tempias air hujan deras.': 'Memberikan perlindungan optimal pada puncak kubah dan kanopi lengkung dari terpaan angin badai dan tempias air hujan deras.',
  'terpasang sempurna mengikuti lengkungan atap kanopi dan gedung tanpa celah, memberikan perlindungan cuaca maksimal serta estetika modern.': 'Terpasang sempurna mengikuti lengkungan atap kanopi dan gedung tanpa celah, memberikan perlindungan cuaca maksimal serta estetika modern.',
  'lembaran atap gelombang yang diproses lengkung presisi pabrik.': 'Corrugated roof sheets factory crimp-curved with high dimensional precision.',
  'bentuk setengah lingkaran yang halus tidak hanya menambah keindahan atap tetapi juga meminimalkan hambatan angin badai, menjadikannya pilihan sangat aman bagi wilayah pesisir dan dataran tinggi.': 'Bentuk setengah lingkaran yang halus tidak hanya menambah keindahan atap tetapi juga meminimalkan hambatan angin badai, menjadikannya pilihan sangat aman bagi wilayah pesisir dan dataran tinggi.',
  'sistem tumpangan presisi antar-lembaran nok bulat memastikan tidak ada celah air merembes masuk ke bagian loteng atau plafon bangunan.': 'Sistem tumpangan presisi antar-lembaran nok bulat memastikan tidak ada celah air merembes masuk ke bagian loteng atau plafon bangunan.',
  'memberikan sentuhan arsitektur mewah pada puncak atap dengan ketahanan anti korosi unggul dari baja zinium.': 'Memberikan sentuhan arsitektur mewah pada puncak atap dengan ketahanan anti korosi unggul dari baja Zinium.',
  'genteng metal klasik yang sangat serasi dipadukan dengan nok bulat melengkung.': 'Classic metal roof tiles matching beautifully with curved round ridge caps.',
  'genteng metal berpasir alami yang cocok menggunakan nok bulat varian rocky.': 'Natural stone-coated metal tiles paired with Rocky round ridge caps.',
  'didesain presisi dengan lekukan cropping yang mengikuti kontur puncak lembaran atap, menutup sempurna ruang celah dari terpaan angin badai dan tempias air hujan deras.': 'Didesain presisi dengan lekukan cropping yang mengikuti kontur puncak lembaran atap, menutup sempurna ruang celah dari terpaan angin badai dan tempias air hujan deras.',
  'terbuat dari material baja paduan seng-aluminium zinium berkualitas tinggi yang tahan terhadap paparan cuaca tropis ekstrem, panas matahari, dan asam air hujan.': 'Terbuat dari material baja paduan seng-aluminium Zinium berkualitas tinggi yang tahan terhadap paparan cuaca tropis ekstrem, panas matahari, dan asam air hujan.',
  'menutup sempurna celah gelombang atap seng/baja ringan sehingga bebas dari tempias angin kencang dan rembesan air.': 'Menutup sempurna celah gelombang atap seng/baja ringan sehingga bebas dari tempias angin kencang dan rembesan air.',
  'sekrup pengunci nok pada gelombang atap dengan washer karet epdm elastis tahan panas dan anti bocor.': 'Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers preventing leaks.',
  'komponen pelindung sisi pinggir dan perbatasan antara dinding dengan ujung nok cropping.': 'Protective flashing for perimeter roof edges and wall-to-cropping ridge transitions.',
  'profil atap gelombang simetris lebar 1000 mm yang sangat cocok dipadukan dengan nok cropping.': '1000 mm wide symmetrical corrugated roof profile perfectly paired with Cropping Ridge Caps.'
}

// 3. Technical Specifications Labels & Values
export const SPEC_LABELS_EN: ProductTextMap = {
  'lebar': 'Width',
  'tinggi': 'Height',
  'panjang': 'Length',
  'ketebalan': 'Thickness',
  'lebar efektif': 'Effective Width',
  'tinggi gelombang': 'Wave Height',
  'tebal standar': 'Standard Thickness',
  'sudut kemiringan min': 'Min Slope Angle',
  'sudut kemiringan': 'Slope Angle',
  'panjang standar': 'Standard Length',
  'panjang max': 'Max Length',
  'panjang maximum': 'Maximum Length',
  'panjang maksimal': 'Maximum Length',
  'jarak reng': 'Batten Spacing',
  'kebutuhan / m2': 'Requirement / m²',
  'kebutuhan / m²': 'Requirement / m²',
  'kemiringan atap': 'Roof Pitch',
  'lebar flange': 'Flange Width',
  'tinggi web': 'Web Height',
  'berat standar': 'Standard Weight',
  'tegangan leleh': 'Yield Strength',
  'bahan baku': 'Raw Material',
  'bahan material': 'Base Material',
  'nama produk': 'Product Name',
  'lapisan': 'Coating',
  'lapisan lindung': 'Protective Coating',
  'lapisan pelindung': 'Protective Coating',
  'material': 'Material',
  'sni material': 'Material SNI',
  'toleransi': 'Tolerance',
  'aplikasi rekomendasi': 'Recommended Application',
  'rekomendasi aplikasi': 'Recommended Application',
  'standar sni': 'SNI Standard',
  'kebutuhan': 'Requirement',
  'bahan': 'Material',
  'sni bahan': 'Material SNI',
  'ukuran kotak': 'Square Sizes',
  'ukuran persegi panjang': 'Rectangular Sizes',
  'tipe koneksi': 'Connection Type',
  'sudut belokan': 'Bend Angle',
  'fungsi': 'Function',
  'posisi': 'Position',
  'ukuran': 'Size',
  'seal ring': 'Seal Ring',
  'tipe': 'Type',
  'efisiensi': 'Efficiency',
  'dimensi': 'Dimensions',
  'berat': 'Weight',
  'luas area': 'Surface Area',
  'diameter': 'Diameter',
  'ketebalan | berat': 'Thickness | Weight',
  'thck | wgt': 'Thck | Wgt',
  'size (pxl)': 'Size (LxW)',
  'nilai insulasi r-value': 'Thermal R-Value',
  'penurunan suhu': 'Temp Reduction',
  'standar mutu': 'Quality Standard',
  'pilihan ketebalan': 'Thickness Options',
  'tinggi kaki': 'Leg Height',
  'spesifikasi': 'Specifications',
  'fitur': 'Features & Advantages',
  'fitur & keunggulan': 'Features & Advantages',
  'keunggulan': 'Advantages',
  'keunggulan produk': 'Product Advantages',
  'tipe profil': 'Profile Types',
  'pilihan tipe': 'Profile Types',
  'aksesoris': 'Accessories',
  'aksesori & penunjang': 'Accessories & Support',
  'produk & aksesoris penunjang': 'Accessories & Support Products',
  'panduan instalasi': 'Installation Guide',
  'petunjuk pemasangan': 'Installation Guide',
  'produk terkait': 'Related Products',
  'produk terkait & solusi rangka lainnya': 'Related Products & Framing Solutions',
  'varian': 'Variants',
  'warna': 'Color',
  'pilihan warna': 'Color Options',
  'finishing': 'Finishing',
  'varian finishing': 'Finishing Variants',
  'koleksi resmi kencana': 'Official KENCANA Collection',
  'varian modular': 'Modular Variants',
  'dimensi profil kisi-kisi': 'Grille Profile Dimensions',
  '4 pilihan ukuran': '4 Size Options',
  'rangka hanger plafon': 'Ceiling Hanger Frame',
  'tebal 0.75 mm': 'Thickness 0.75 mm',
  'visual produk resmi': 'Official Product Visual',
  'baja ringan': 'Lightweight Steel',
  'rangka baja ringan': 'Lightweight Steel Framing',
  'rangka baja berat': 'Heavy Steel Framing',
  'pipa hollow galvanis': 'Galvanized Hollow Pipe',
  'pipa galvanis': 'Galvanized Pipe',
  'struktural decking': 'Structural Decking',
  'rangka partisi': 'Partition Framing',
  'rangka plafon': 'Ceiling Framing',
  'atap': 'Roofing',
  'genteng': 'Roof Tiles',
  'baut': 'Fasteners',
  'insulasi': 'Insulation',
  'talang': 'Gutters'
,
  'instalasi': 'Installation',
  '*bisa custom': '*custom sizes available',
  'kepala baut': 'Bolt Head',
  'dimensi standar': 'Standard Dimensions',
  'tipe kepala': 'Head Type',
  'kelebihan': 'Advantages',
  '*tebal > 0.35 mm': '*thickness > 0.35 mm',
  '*produk ini dapat dipesan dengan laminasi (alumunium foil) / dengan lapisan pasir': '*Available with aluminium foil lamination or natural stone granule coating',
  'ujung': 'End',
  'kepala': 'Head',
  'aplikasi': 'Application',
  'single layer tebal': 'Single Layer Thickness',
  'double layer tebal': 'Double Layer Thickness',
  'panjang maksimum': 'Maximum Length',
  'sistem': 'System',
  'seal cap': 'Seal Cap',
  'lebar profil': 'Profile Width',
  'tinggi profil': 'Profile Height',
  'untuk produk nok berwarna': 'for Color Coated Ridge Cap products',
  'coating': 'Coating',
  'tinggi total': 'Total Height',
  'diameter kincir': 'Turbine Diameter',
  'tinggi kincir': 'Turbine Height',
  'pangkon atas': 'Top Mounting Bracket',
  'tebal': 'Thickness',
  'varian profil': 'Profile Variants',
  'tinggi lekukan': 'Indent Height',
  'tipe pita': 'Tape Type',
  'pasta': 'Joint Compound',
  'ukuran daun': 'Vane Dimensions',
  'jumlah daun': 'Number of Vanes',
  '*sesuai pemesanan': '*made to order'
}

export const SPEC_VALUES_EN: ProductTextMap = {
  'sesuai pesanan, di atas 14 m bisa ros': 'Made to order (lengths >14 m rolled on site via ROS)',
  'sesuai pesanan': 'Made to order',
  'sesuai pesanan (cut-to-length)': 'Made to order (Cut-to-Length)',
  'custom (cut-to-length)': 'Custom (Cut-to-Length)',
  'custom': 'Custom',
  'sesuai kebutuhan': 'As required',
  'tergantung pesanan': 'Made to order',
  'tegangan leleh minimum 5500 kg/cm2': 'Minimum yield strength 5,500 kg/cm² (G550)',
  'tegangan leleh minimum 3000 kg/cm2': 'Minimum yield strength 3,000 kg/cm² (G300)',
  '*>14 m dapat menggunakan ros': '*Lengths >14 M can use Roll On Site (ROS)',
  '5° maksimal 60°': '5° Minimum – 60° Maximum',
  '14 meter': '14 Meters',
  'hingga 15.4': 'Up to 15.4',
  'meredam suhu s/d 8°c': 'Reduces Temp up to 8°C',
  'meredam suhu hingga 8°c': 'Reduces Temp up to 8°C',
  'meredam suhu 20°c - 30°c': 'Reduces Temp by 20°C - 30°C',
  'penurunan suhu 20°c - 30°c': 'Temp reduction of 20°C - 30°C',
  'zinc – aluminium': 'Zinc – Aluminium (Zinium)',
  'zinc - aluminium': 'Zinc – Aluminium (Zinium)',
  'alumunium double foil foam': 'Aluminium Double Foil Foam',
  'mpet + bubble + mpet': 'MPET + Bubble + MPET',
  'alu co. + bubble + alu co.': 'Alu Co. + Bubble + Alu Co.',
  'al foil - bubble - al foil': 'AL Foil + Bubble + AL Foil',
  'per roll': 'per roll',
  '4 mm & 10 mm': '4 mm & 10 mm',
  'green-earth': 'Green-Earth Certified',
  'boltless (klip pengunci tersembunyi / concealed fixing)': 'Boltless (Concealed Locking Clip / Concealed Fixing)',
  'baja lapis seng aluminium zinium sni 4096:2007': 'Zinium Zinc-Aluminium Coated Steel SNI 4096:2007',
  'baja lapis seng aluminium zinium': 'Zinium Zinc-Aluminium Coated Steel',
  'baja lapis seng aluminium': 'Zinc-Aluminium Coated Steel',
  'baja mutu tinggi': 'High Tensile Steel',
  'zinium (55% al, 43.5% zn, 1.5% si)': 'Zinium (55% Al, 43.5% Zn, 1.5% Si)',
  '55% aluminium, 43.5% seng, 1.5% silikon': '55% Aluminium, 43.5% Zinc, 1.5% Silicon',
  '55% aluminium, 43.5% zinc, 1.5% silicon': '55% Aluminium, 43.5% Zinc, 1.5% Silicon',
  'pilihan finishing dekoratif bernilai estetika tinggi': 'High aesthetic decorative finishing option',
  'standar sni zinium': 'SNI Zinium Standard',
  'presisi teruji boltless': 'Tested Boltless Precision',
  'presisi teruji': 'Tested Precision'
,
  'waferhead low profile': 'Low Profile Waferhead',
  'baja galvanis zinium g550': 'High Tensile Zinium Steel G550',
  'pengunci sambungan interlock': 'Interlock Seam Locking',
  'ruspert anti karat tropis': 'Tropical Anti-Corrosion Ruspert',
  'wafer head pipih rata': 'Flat Wafer Head',
  'rata sempurna & kuat cengkeram': 'Flush Alignment & High Grip Strength',
  'meredam panas': 'Thermal Barrier',
  'ruangan lebih sejuk': 'Cooler Indoor Environment',
  'anti rayap': '100% Termite Proof',
  'kuat dan tahan lama': 'Strong & Long-Lasting Durability',
  'anti bocor': '100% Leak Proof',
  'tahan api': 'Fire Resistant',
  'bebas perawatan': 'Zero Maintenance',
  'hemat rangka': 'Framing Cost Savings',
  'daya tampung air optimal': 'Optimal Water Runoff Capacity',
  'klip pengunci tanpa melubangi atap': 'Concealed locking clip without roof piercing',
  'mata bor self-drilling': 'Self-Drilling Point',
  'ruspert anti karat ber-ring epdm': 'Tropical Anti-Corrosion Ruspert with EPDM Washer',
  'pengikatan klip strap ke gording': 'Strap clip fastening to purlins',
  'jahit overlap sambungan rusuk': 'Rib overlap lap stitching',
  'upvc matching color cap': 'uPVC Matching Color Cap',
  'natural stone granules': 'Natural Stone Granules',
  'baja high tensile zinium': 'High Tensile Zinium Steel',
  '25 mm + 10 mm (lekukan ke atas)': '25 mm + 10 mm (Upward Flange)',
  'compound serat halus': 'Fine Fiber Joint Compound',
  'perapian nat sambungan': 'Joint Flush Seaming',
  '2 daun': '2 Vanes / Tiles',
  'nok cakra berpasir / color': 'Stone-Coated / Color Coated Cakra Ridge Cap',
  'matching warna atap': 'Matching Roof Color',
  'nok klasik berpasir / color': 'Stone-Coated / Color Coated Classic Ridge Cap',
  'taburan pasir batu alam': 'Natural Stone Granule Coating',
  'nok rocky berpasir / color': 'Stone-Coated / Color Coated Rocky Ridge Cap',
  'matching warna pasir': 'Matching Stone Color',
  'nok tora-tora berpasir / color': 'Stone-Coated / Color Coated Tora-Tora Ridge Cap',
  '6 m, dan bisa custom': '6 m, and custom lengths available',
  'custom sesuai kebutuhan': 'Custom Made to Order',
  '12 meter': '12 Meters',
  '6 meter': '6 Meters',
  '4 meter': '4 Meters',
  '3 meter': '3 Meters',
  '4.00 meter': '4.00 Meters',
  '3.00 meter': '3.00 Meters',
  '6.00 meter': '6.00 Meters'
}

// 4. Color Swatches
export const COLOR_NAMES_EN: ProductTextMap = {
  'biru bromo': 'Bromo Blue',
  'biru laut': 'Sea Blue',
  'hijau borneo': 'Borneo Green',
  'merah merapi': 'Merapi Red',
  'merah carita': 'Carita Red',
  'coklat bengkalis': 'Bengkalis Brown',
  'coklat toraja': 'Toraja Brown',
  'hitam rumbai': 'Rumbai Black',
  'netral': 'Natural Silver (Zinium)',
  'netral zinium': 'Natural Silver (Zinium)',
  'putih doff': 'Matte White',
  'putih': 'White',
  'abu-abu': 'Grey',
  'hitam': 'Black'
}

// 5. Technical Quotes & Tagline Banners
export const TECHNICAL_BANNERS_EN: ProductTextMap = {
  'kr 5750 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran pada pemakaian atap.':
    'KR 5750 is equipped with a precision anti-capillary safety groove that effectively prevents water seepage and leakage in roof applications.',
  'kr 3760 memiliki daya alir air optimal yang cocok untuk bentang atap panjang bangunan komersial.':
    'KR 3760 features optimal water discharge volume, engineered for wide-span commercial and warehouse roofs.',
  'trimlock memiliki keunggulan sistem tumpangan pengikat tersembunyi yang memastikan ketahanan maksimal terhadap kebocoran.':
    'Trimlock features a concealed fastener overlap system providing superior watertight reliability and modern architectural lines.',
  'ecoclip mengusung sistem klip tanpa melubangi atap untuk perlindungan bebas bocor 100% pada sudut kemiringan rendah.':
    'Ecoclip utilizes a boltless clip-lock system without piercing roof sheets, ensuring 100% leak-proof protection on low-pitch roofs.',
  'ecosnap menghadirkan tampilan standing seam modern tanpa sekrup luar, ideal untuk arsitektur kontemporer.':
    'Ecosnap delivers a contemporary standing seam aesthetic without exposed fasteners, ideal for modern architectural projects.',
  'ecospan memberikan kombinasi efisiensi biaya dan daya tampung air tinggi untuk atap pabrik dan gudang.':
    'Ecospan delivers the ideal balance of cost efficiency and high rainwater capacity for commercial warehouses and factories.',
  'ecotrim dengan lebar efektif 1060 mm memberikan efisiensi pemasangan dan penghematan material terbaik di kelasnya.':
    'Ecotrim with 1060 mm effective width delivers the highest installation speed and material economy in its class.',
  'gelombang bulat menghadirkan estetika timeless dengan profil berdaya tahan karat zinium berstandar sni.':
    'Round Wave provides timeless classic aesthetics with tested Zinium corrosion resistance certified to SNI standards.',
  'atap upvc kencana tahan terhadap zat kimia asam, garam pesisir, serta memberikan insulasi termal superior.':
    'KENCANA UPVC Roofing resists acidic chemicals and coastal salt air while providing superior thermal and acoustic insulation.',
  'lengkung flora memungkinkan realisasi atap lengkung mulus tanpa sambungan rawan tampias untuk kanopi megah.':
    'Curved Flora enables seamless smooth curved roof realizations free from splash-prone joints for grand architectural canopies.',
  'genteng cakra menghadirkan pola profil khas yang anggun dan kokoh untuk atap hunian tropis indonesia.':
    'Cakra Roof Tile delivers an elegant, sturdy signature profile pattern for tropical residential roofs.',
  'genteng klasik memberikan nuansa tradisional yang prestisius dengan teknologi baja ringan modern anti rayap.':
    'Classic Roof Tile provides prestigious traditional aesthetics with modern termite-proof lightweight steel durability.',
  'genteng rocky bertekstur kokoh dengan sambungan presisi untuk perlindungan ekstra terhadap cuaca ekstrem.':
    'Rocky Roof Tile features a sturdy textured profile with precision interlocking for extra protection in extreme weather.',
  'genteng tora-tora menawarkan efisiensi bobot dan pemasangan cepat untuk rumah tinggal dan proyek perumahan.':
    'Tora-Tora Roof Tile offers weight efficiency and fast assembly for residential homes and housing developments.',
  'kanal c truss kencana memiliki profil kaku ber-emboss untuk struktur kuda-kuda yang kokoh dan presisi.':
    'KENCANA C-Channel Truss features a rigid embossed profile for sturdy, precision-engineered roof trusses.',
  'reng asimetris kencana dirancang untuk cengkeraman sekrup yang kuat dan dudukan genteng yang presisi.':
    'KENCANA Asymmetrical Batten is engineered for strong screw grip and precision roof tile seating.',
  'hollow plafon kencana memberikan rangka plafon yang rata, tahan karat, anti rayap, dan tidak mudah melendut.':
    'KENCANA Ceiling Hollow provides a flat, rust-resistant, termite-proof, and sag-resistant ceiling frame.',
  'metal stud dan u-runner kencana mempercepat pembuatan partisi ruangan dengan struktur kokoh dan sejajar.':
    'KENCANA Metal Stud and U-Runner accelerate partition assembly with sturdy, plumb structural framing.',
  'ecodeck dan floordeck kencana menghemat pemakaian beton dan perancah pada pengecoran dak lantai bertingkat.':
    'KENCANA Ecodeck and Floordeck reduce concrete volume and scaffolding needs in multi-story floor slab casting.',
  'tingkatkan efisiensi termal bangunan anda dengan bubble insulation kencana – pilihan cerdas untuk kenyamanan maksimal!':
    'Boost your building thermal efficiency with KENCANA Bubble Insulation – The smart choice for maximum comfort!',
  'talang kencana memastikan aliran air hujan lancar bebas bocor dan korosi untuk seluruh keliling atap bangunan.':
    'KENCANA Gutters ensure smooth, leak-free, and corrosion-free rainwater drainage around the entire roof perimeter.',
  'spring clip greenhouse kencana memudahkan penguncian plastik uv dan paranet secara kuat, rapi, dan tidak merusak lembaran.':
    'KENCANA Greenhouse Spring Clip facilitates strong, neat, non-damaging locking of UV film and shading nets.',
  'pipa galvanis kencana tahan terhadap karat dan benturan untuk kebutuhan pagar, kanopi, dan konstruksi serbaguna.':
    'KENCANA Galvanized Pipe resists rust and impact for fencing, canopies, and multipurpose construction.',
  'dibuat dari material berkualitas tinggi dengan finishing premium, kencana ceiling adalah pilihan ideal bagi anda yang menginginkan plafon dengan kesan modern.':
    'Crafted from high-grade materials with premium finishing, KENCANA Ceiling is the ideal choice for modern interior spaces.'
,
  'melindungi dinding dari kerusakan, airclad dapat mengurangi kebutuhan perbaikan dan perawatan rutin pada eksterior bangunan.': 'Protecting walls from weather damage, Airclad significantly reduces routine exterior repairs and maintenance.',
  'memiliki alur pengaman sehingga aman dari kebocoran saat dipasang walaupun produk sudah dilengkung.': 'Engineered with anti-leak safety grooves ensuring 100% watertight performance even after crimp curving.',
  'dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang dan bebas sekrup terbuka.': 'Designed with a compact width under half a meter, making installation effortless with zero exposed screws.',
  'atap 10 gelombang (kr10) ini sesuai untuk bangunan dengan bentangan lebar dan landai, dilengkapi alur pengaman anti kebocoran.': 'The 10-wave roof (KR10) is ideal for wide-span, low-slope structures, equipped with anti-leak safety capillary grooves.',
  'dilengkapi pula dengan alur pengaman, menjadikan produk ini aman dari kebocoran.': 'Equipped with safety capillary grooves, making this profile exceptionally leak-proof.',
  'atap kanopi dengan bentuk profil bunga yang menjadikan atap kanopi lebih elegan dan modern.': 'Canopy roof with a floral profile design that elevates architectural canopies with modern elegance.',
  'atap dengan sistem penguncian tersembunyi (concealed fixing) tanpa pelubangan sekrup tembus untuk perlindungan maksimal dari kebocoran.': 'Roof with concealed fixing clip system without piercing screw holes for maximum leak protection.',
  'atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (boltless)': 'Precision overlapping roof system engineered where roof sheets are never pierced (Boltless).',
  'dirancang untuk memberikan perlindungan maksimal, daya tahan tinggi, dan tampilan yang menawan.': 'Engineered to deliver maximum weather protection, long-term durability, and stunning architectural aesthetics.',
  'alur pengaman anti bocor serta sistem pengunci overlapping yang presisi untuk perlindungan maksimal bangunan bentang luas.': 'Anti-leak safety groove and precision interlocking overlap for maximum wide-span building protection.',
  'inovasi profil pada ecotrim pun membuat produk ini tidak mudah penyok dan aman dari kebocoran berkat sistem overlapping yang saling mengunci.': 'Profile innovations in Ecotrim make it dent-resistant and leak-free thanks to its tight interlocking overlap system.',
  'design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien.': 'Round wave design provides reinforced structural strength and higher rainwater drainage efficiency.',
  'memiliki profil garis pada bagian tengah sehingga membuat profil atap ini lebih kuat dan aman dari limpasan debit air hujan deras.': 'Features central stiffening ribs that reinforce the profile against deflection and heavy rainwater runoff.',
  'produk ini mampu mereduksi panas dan kebisingan sehingga membuat ruangan tetap sejuk dan nyaman seumur hidup.': 'Effectively dampens solar heat and rain noise to keep rooms cool and quiet for a lifetime.',
  'menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.': 'Seals roof peak gaps completely, protecting buildings from dust, rainwater seepage, and small animals.',
  'solusi ventilasi yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan tanpa energi listrik.': 'An efficient, zero-energy ventilation solution that maximizes interior air circulation without electricity.',
  'profil memiliki rusuk pengaku, sehingga kekuatan produk lebih kuat dan kokoh': 'Equipped with stiffening ribs that provide superior rigidity and structural strength.',
  'profil z presisi tinggi kencana memberikan aksen bayangan arsitektural yang konsisten, tahan korosi, dan mempercantik interior tanpa risiko retak perimeter.': 'High-precision KENCANA Z-profile delivers consistent architectural shadow reveals, corrosion resistance, and crack-free perimeter aesthetics.',
  'memiliki banyak gelombang simetris, membuat genteng cakra kencana kokoh menampung debit air hujan deras dan aman dari kebocoran.': 'Multiple symmetrical ribs make KENCANA Cakra Tile sturdy against heavy rain downpours and completely leak-proof.',
  'genteng metal klasik ini sangat cocok digunakan di daerah rawan gempa atau tanah gambut dengan bobot ringan hanya 1/10 genteng beton.': 'This classic metal roof tile is ideal for seismic zones and soft soils with an ultra-light weight only 1/10 of concrete tiles.',
  'perpaduan genteng metal dan taburan pasir batu alam bjlas berkualitas dengan alur kapiler overlapping menjadikan genteng rocky aman dari kebocoran.': 'The combination of metal tile and natural stone granule coating with capillary grooves makes Rocky Tile completely leak-free.',
  'memiliki profil dengan cekungan lebih besar membuatnya mampu menampung lebih banyak air dengan alur kapiler overlapping yang aman dari kebocoran.': 'Extra-deep wave valleys accommodate higher water volumes with capillary overlap grooves for zero-leak reliability.',
  'menutup celah di puncak atap melengkung, melindungi bangunan dari debu, air hujan, dan hewan kecil.': 'Seals gaps at curved roof peaks, protecting structures from dust, driving rain, and small pests.',
  'menutup celah di puncak atap secara presisi, melindungi bangunan dari debu, air hujan, dan hewan kecil.': 'Precisely seals roof peak gaps, protecting buildings from dust, heavy rain seepage, and pests.'
}

// 6. Intro Headings
export const INTRO_HEADINGS_EN: ProductTextMap = {
  'solusi atap 5 gelombang terpopuler dengan alur pengaman anti bocor teruji':
    'Most Popular 5-Wave Roofing Solution with Tested Leak-Proof Protection',
  'solusi atap 3 gelombang kokoh dengan efisiensi bentang lebar dan daya tampung air maksimal':
    'Sturdy 3-Wave Roofing Solution with Wide Span Efficiency and Maximum Water Discharge',
  'solusi atap boltless clip-lock dengan perlindungan anti bocor maksimal tanpa melubangi lembaran atap':
    'Boltless Clip-Lock Roofing Solution with Maximum Leak Protection Without Piercing Roof Sheets',
  'solusi atap standing seam estetis modern tanpa sekrup luar':
    'Aesthetic Standing Seam Roofing Solution with Concealed Fasteners',
  'solusi atap trapesium ekonomis dan berdaya alir tinggi untuk bangunan komersial':
    'Cost-Effective Trapezoidal Roofing Solution with High Drainage for Commercial Buildings',
  'solusi atap lebar 1060 mm untuk efisiensi pemasangan dan penghematan biaya':
    '1060 mm Wide Roofing Solution for Installation Speed and Cost Savings',
  'solusi atap profil bulat klasik yang timeless dan kokoh berstandar sni':
    'Classic Timeless Round Profile Roofing Solution with Sturdy SNI Standards',
  'solusi atap upvc tahan kimia dan korosi untuk kawasan industri dan pesisir':
    'Chemical & Corrosion-Resistant UPVC Roofing for Industrial and Coastal Environments',
  'solusi atap lengkung mulus tanpa sambungan untuk arsitektur kanopi modern':
    'Seamless Curved Roofing Solution for Modern Architectural Canopies',
  'genteng metal cakra bernuansa anggun dengan ketahanan baja ringan kokoh':
    'Cakra Metal Roof Tiles: Elegant Profile with Sturdy Lightweight Steel Durability',
  'genteng metal klasik berestetika tradisional dengan teknologi modern anti rayap':
    'Classic Metal Roof Tiles: Traditional Aesthetics with Modern Termite-Proof Technology',
  'genteng metal rocky bertekstur kokoh untuk perlindungan maksimal dari cuaca ekstrem':
    'Rocky Metal Roof Tiles: Sturdy Textured Interlocking for Maximum Weather Resistance',
  'genteng metal tora-tora berbobot ringan untuk efisiensi proyek perumahan':
    'Tora-Tora Metal Roof Tiles: Lightweight Efficiency for Residential Developments',
  'rangka kuda-kuda kanal c kaku ber-emboss untuk struktur atap yang aman dan presisi':
    'Rigid Embossed C-Channel Truss for Safe, Precise Roof Framing Structures',
  'rangka reng asimetris presisi untuk dudukan genteng yang kuat dan rapi':
    'Precision Asymmetrical Batten for Secure, Neat Roof Tile Seating',
  'hollow plafon dan furing presisi anti lendut untuk plafon yang rata sempurna':
    'Precision Anti-Sag Ceiling Hollow and Furring for Perfectly Level Ceilings',
  'metal stud dan u-runner untuk rangka partisi interior yang kokoh dan presisi':
    'Metal Stud and U-Runner for Sturdy, Plumb Interior Drywall Partitions',
  'plat floordeck baja komposit untuk efisiensi pengecoran lantai dak bertingkat':
    'Composite Steel Floordeck for High Efficiency Multi-Story Concrete Slab Casting',
  'sistem talang air zinium lengkap tahan karat untuk drainase atap lancar':
    'Complete Anti-Rust Zinium Gutter System for Smooth Roof Rainwater Drainage',
  'bubble insulation green-earth peredam panas dan suara ramah lingkungan':
    'Eco-Friendly Green-Earth Bubble Insulation Thermal & Acoustic Shield',
  'spring clip greenhouse untuk penguncian plastik uv dan paranet yang rapi dan kuat':
    'Greenhouse Spring Clip for Neat, Heavy-Duty UV Film and Shading Net Fastening',
  'pipa hollow galvanis serbaguna tahan karat untuk pagar, kanopi, dan konstruksi':
    'Multipurpose Galvanized Hollow Pipe for Fences, Canopies, and General Construction'
,
  'dinding metal ventilasi airclad pelindung fasad bangunan & sirkulasi alami': 'Airclad Ventilated Metal Wall: Facade Protection & Natural Airflow',
  'model atap lengkung presisi dengan alur pengaman anti bocor teruji': 'Precision Curved Roofing Model with Tested Anti-Leak Safety Groove',
  'atap snap-lock interlocking bebas sekrup luar dengan estetika minimalis modern': 'Concealed Snap-Lock Interlocking Roof with Modern Minimalist Aesthetics',
  'solusi atap 10 gelombang simetris untuk bangunan bentangan lebar & sudut landai': 'Symmetrical 10-Wave Roofing Solution for Wide Spans & Low-Pitch Slopes',
  'solusi atap 12 gelombang ekstra lebar 930 mm untuk efisiensi maksimal': '12-Wave Extra-Wide 930 mm Roofing Solution for Maximum Efficiency',
  'solusi atap 9 gelombang rapat untuk distribusi aliran air hujan optimal': 'Dense 9-Wave Roofing Solution for Optimal Rainwater Drainage Distribution',
  'atap kanopi dengan bentuk profil bunga yang menjadikan fasad lebih elegan': 'Canopy Roof with Floral Profile Shaping Elegant Architectural Facades',
  'atap boltless sistem klip tersembunyi bebas pelubangan baut untuk perlindungan maksimal': 'Boltless Concealed Clip Roof Without Screw Piercing for Maximum Protection',
  'solusi atap & cladding boltless modern bebas sekrup luar': 'Modern Boltless Roofing & Cladding Solution with Concealed Fasteners',
  'atap 9 gelombang rapat dinamis berdaya tahan tinggi untuk perlindungan maksimal': 'Dynamic 9-Wave Dense High-Durability Roof for Maximum Protection',
  'ecospan (750 & 1000)': 'Ecospan (750 & 1000)',
  'inovasi atap 5 gelombang ekstra lebar 1060 mm dengan profil kaku tidak mudah penyok': 'Extra-Wide 1060 mm 5-Wave Roof Innovation with Rigid Dent-Resistant Profile',
  'desain gelombang bulat timeless dengan kekuatan ekstra & pembuangan air efisien': 'Timeless Round Wave Design with Extra Strength & Efficient Drainage',
  'tinggi gelombang 30 mm dengan kapasitas debit air sangat besar & rusuk penguat tengah': '30 mm Rib Height with Extra-Large Water Capacity & Center Reinforcing Rib',
  'atap upvc dinding ganda berongga meredam panas & suara untuk kesejukan maksimal': 'Twin-Wall Hollow uPVC Roofing: Heat & Acoustic Damping for Maximum Comfort',
  'nok standar segitiga universal penutup puncak atap andal & kedap air': 'Universal Triangular Standard Ridge Cap: Reliable & Watertight Roof Peak Cover',
  'nok genteng metal penutup puncak bubungan rapi, presisi & kedap air': 'Metal Roof Tile Ridge Cap: Neat, Precision & Watertight Peak Flashing',
  'nok spc (special profile cap) penutup puncak atap tegas & ekstra kuat': 'SPC (Special Profile Cap) Ridge: Bold & Extra-Strong Roof Peak Enclosure',
  'turbin ventilator solusi sirkulasi udara alami bebas biaya listrik 24 jam': 'Turbine Ventilator: Zero-Electricity 24-Hour Natural Ventilation Solution',
  'kanal c (truss) kencana': 'KENCANA C-Channel (Truss)',
  'reng asimetris kencana': 'KENCANA Asymmetrical Batten',
  'shadow line kencana solusi rangka plafon celah tali air presisi': 'KENCANA Shadow Line: Precision Reveal Ceiling Framing Solution',
  'genteng metal profil multi-gelombang kuat berdaya tampung air hujan maksimal': 'Multi-Wave Metal Roof Tile: Sturdy with Maximum Rainwater Drainage Capacity',
  'genteng metal profil klasik elegan, sangat ringan & andal untuk iklim tropis': 'Classic Metal Roof Tile: Elegant Profile, Ultra-Lightweight & Tropical-Proof',
  'genteng metal berpasir alami penahan panas & peredam bising hujan tropis': 'Natural Stone-Coated Metal Roof Tile: Heat Barrier & Tropical Rain Sound Damping',
  'genteng metal cekungan ekstra besar, aliran air maksimal & kuncian anti-badai': 'Extra-Deep Wave Metal Roof Tile: Maximum Flow Capacity & Storm-Lock Seam',
  'nok atap lengkung penutup puncak kubah & kanopi melengkung presisi': 'Curved Roof Ridge Cap: Precision Flashing for Domes & Curved Canopies',
  'nok bulat bubungan puncak setengah lingkaran aerodinamis & elegan': 'Round Half-Circle Ridge Cap: Aerodynamic, Elegant Peak Enclosure',
  'nok cropping penutup puncak atap presisi anti bocor berstandar sni': 'Cropping Ridge Cap: Precision SNI-Certified Leak-Proof Peak Flashing'
}

// 7. Showcase Items

// 6b. Intro Descriptions
export const INTRO_DESCRIPTIONS_EN: ProductTextMap = {
  'airclad hadir sebagai solusi dinding metal ventilasi arsitektural yang dirancang untuk melindungi fasad bangunan dari paparan cuaca tropis ekstrem sekaligus mengoptimalkan sirkulasi udara alami. desain celah ventilasi presisi mencegah air hujan merembes ke dalam struktur dinding utama. diproduksi dari baja lapis zinium anti karat berkualitas prima berstandar sni 4096:2007.':
    'Airclad is an architectural ventilated metal wall system engineered to shield building facades from harsh tropical weathering while optimizing natural airflow. Precision ventilation louvers prevent rainwater from penetrating the primary wall envelope. Fabricated from premium rust-resistant Zinium steel certified to SNI 4096:2007.',
  'atap lengkung kencana adalah solusi arsitektural modern untuk bangunan yang membutuhkan profil atap busur melengkung tanpa sambungan. dibuat dengan teknologi crimping presisi tinggi di pabrik, profil ini mengikuti lekukan kurva desain dengan sempurna, menjaga ketahanan terhadap beban angin dan kebocoran air hujan. sangat cocok untuk kanopi, gelanggang olahraga, dan hanggar.':
    'KENCANA Curved Roof is a modern architectural solution for structures requiring seamless arched roof profiles. Fabricated with high-precision factory crimping technology, it follows curved design contours perfectly while maintaining high wind-load resistance and leak-proof performance. Ideal for canopies, sports arenas, and hangars.',
  'ecosnap hadir sebagai atap snap-lock modern dengan sistem pengikatan tersembunyi yang mengunci kuat tanpa menggunakan sekrup luar. desain standing seam yang ramping dan minimalis memberikan sentuhan visual arsitektur kontemporer yang elegan, cocok untuk hunian premium, villa, dan bangunan komersial yang mengutamakan kerapian fasad dan atap bebas bocor.':
    'Ecosnap is a modern snap-lock standing seam roof with concealed fastening that locks securely without external piercing screws. Its sleek minimalist standing seam profile provides elegant contemporary aesthetics, ideal for premium residences, villas, and commercial buildings demanding clean facades and zero leaks.',
  'kr 10760 merupakan atap baja ringan berprofil 10 gelombang simetris yang dirancang khusus untuk bangunan industri dan komersial dengan bentangan lebar serta sudut kemiringan landai. dilengkapi alur pengaman anti kebocoran pada overlapping yang menjamin perlindungan optimal dari tampias hujan deras dan angin kencang.':
    'KR 10760 is a 10-wave symmetrical lightweight steel roof profile specifically engineered for commercial and industrial structures with wide spans and gentle slopes. Equipped with capillary anti-leak grooves at overlaps ensuring maximum protection against driving rain and heavy winds.',
  'kr 12930 menghadirkan efisiensi pemasangan terbaik dengan lebar efektif ekstra lebar 930 mm dan 12 gelombang kokoh. mengurangi jumlah sambungan lateral lembaran atap pada bangunan bentang luas, mempercepat waktu pengerjaan proyek, dan menghemat total biaya konstruksi atap pabrik, gudang, dan ruko.':
    'KR 12930 delivers peak assembly efficiency with an extra-wide 930 mm effective coverage and 12 sturdy waves. Minimizes lateral overlap joints across wide spans, accelerates construction speed, and reduces total framing costs for factories, warehouses, and commercial buildings.',
  'kr 9680 hadir dengan profil 9 gelombang rapat yang memberikan kekuatan lentur tinggi dan distribusi aliran pembuangan air hujan yang sangat merata. dilengkapi alur pengaman samping yang rapat untuk memastikan atap bebas dari rembesan air dan tampias pada iklim tropis bercurah hujan tinggi.':
    'KR 9680 features a dense 9-wave profile that provides high bending stiffness and exceptionally uniform rainwater runoff distribution. Equipped with snug side capillary grooves ensuring zero water seepage and wind splash in heavy tropical rains.',
  'lengkung flora kencana adalah atap kanopi dekoratif dengan bentuk profil bermotif bunga yang elegan dan artistik. memberikan nilai estetika tinggi pada fasad bangunan kanopi teras, carport, dan walkway tanpa mengurangi kekuatan struktural dan perlindungan dari panas matahari serta hujan.':
    'KENCANA Lengkung Flora is a decorative canopy roof with an artistic floral profile motif. Imparts high architectural aesthetic value to terrace canopies, carports, and walkways while ensuring dependable structural strength and weather protection.',
  'trimlock 760 hadir sebagai solusi atap baja ringan modern dengan sistem penguncian tersembunyi (concealed fixing) tanpa pelubangan sekrup tembus pada lembaran. dilengkapi rusuk gelombang tinggi 30 mm dan lebar efektif 760 mm, trimlock memberikan kapasitas drainase air hujan optimal untuk bangunan bentang lebar.':
    'Trimlock 760 is a modern lightweight steel roof solution with concealed fixing clips without piercing screw holes. Featuring 30 mm high wave ribs and 760 mm effective width, Trimlock delivers optimal rainwater discharge capacity for wide-span buildings.',
  'menghadirkan sistem atap dan cladding modern dengan tampilan estetik tanpa sekrup terbuka. sistem pengikatan tersembunyi memberikan pemasangan yang lebih rapi, kuat, dan tahan terhadap berbagai kondisi cuaca.':
    'Delivers modern roofing and cladding systems with sleek aesthetics and no exposed fasteners. Concealed fastening provides a cleaner, stronger, and more weather-resistant architectural finish.',
  'atap econine merupakan produk atap baja ringan kencana dengan profil 9 gelombang rapat. dibuat dari material baja mutu tinggi dengan lapisan pelindung zinium anti karat, econine memastikan bangunan anda tetap aman, sejuk, dan tahan lama dalam berbagai kondisi cuaca ekstrem tropis.':
    'Econine is a KENCANA lightweight steel roof featuring 9 dense waves. Manufactured from high-tensile steel with anti-corrosion Zinium protective coating, Econine ensures structures remain safe, cool, and durable under extreme tropical weather.',
  'ecospan hadir sebagai solusi atap baja ringan untuk bangunan dengan bidang luas dan kemiringan landai. profilnya dilengkapi alur pengaman untuk meningkatkan ketahanan terhadap kebocoran serta dapat dibentuk melengkung sesuai kebutuhan desain.':
    'Ecospan serves as a lightweight steel roof solution for large-area buildings with low roof pitches. Features anti-leak safety grooves and can be crimp-curved to suit unique architectural design requirements.',
  'atap dengan 5 gelombang ini tidak hanya dilengkapi dengan overlapping yang saling mengunci dan alur pengaman, sehingga aman dari kebocoran. inovasi profil pada ecotrim pun membuat produk ini tidak mudah penyok. dilengkapi pula dengan berbagai pilihan warna, menjadikan ecotrim siap untuk mempercantik tampilan bangunan.':
    'This 5-wave roof features interlocking overlaps and anti-capillary grooves for total leak prevention. Profile innovations also make Ecotrim dent-resistant, while diverse color choices elevate building exterior aesthetics.',
  'gelombang atap dengan bentuk bulat memiliki desain yang terkesan luwes dan tidak kaku seperti profil trapesium biasa, sangat ideal untuk desain bangunan yang mengutamakan nilai estetika. desain kurva sinusoidal memiliki ketahanan lentur prima dan kemampuan penyaluran air hujan yang sangat efisien.':
    'Round wave roofing offers a graceful, flowing aesthetic distinct from standard trapezoidal profiles, ideal for architecture prioritizing visual appeal. Its sinusoidal curve profile delivers high flexural strength and highly efficient water runoff.',
  'memiliki tinggi gelombang 30 mm dengan 3 rusuk utama membuat kr-3 memiliki daya tampung air limpasan yang sangat lega. dilengkapi profil garis penguat pada bagian tengah bidang bawah gelombang sehingga struktur atap jauh lebih kaku dan tahan lendut. alur pengaman pada bagian overlapping mencegah kebocoran air secara optimal.':
    'Featuring 30 mm high ribs with 3 primary crests, KR-3 provides generous rainwater discharge volume. Equipped with center longitudinal stiffening ribs that reinforce the profile against deflection, while overlapping safety grooves prevent water seepage.',
  'dirancang sebagai solusi atap baja ringan tahan karat dengan profil lima gelombang yang memberikan tampilan rapi dan aliran air hujan yang lebih optimal. cocok untuk berbagai kebutuhan hunian dan bangunan modern.':
    'Designed as a rust-resistant lightweight steel roofing solution with a 5-wave profile providing clean lines and optimal rainwater flow. Ideal for residential housing and modern commercial buildings.',
  'kencana upvc adalah atap premium yang terbuat dari bahan material unplasticized polyvinyl chloride (upvc) berkualitas tinggi berbentuk dinding ganda berongga (twin-wall). dilengkapi formula uv protection and stabilizer yang efektif mereduksi radiasi panas dan kebisingan suara air hujan deras.':
    'KENCANA uPVC is a premium twin-wall hollow roofing profile engineered from high-grade unplasticized polyvinyl chloride. Features UV stabilizers that effectively block solar heat radiation and dampen heavy rain impact noise.',
  'nok standar kencana adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil. memiliki bentang sayap lebar 350 mm dengan sudut segitiga universal, nok ini sangat fleksibel dipasang pada berbagai tingkat kemiringan atap spandek. diproduksi dari baja lapis zinium bersertifikasi sni 4096:2007 yang tahan korosi puluhan tahun.':
    'KENCANA Standard Ridge Cap is an essential roofing accessory that seals peak roof gaps, protecting buildings from dust, rain, and small pests. With a wide 350 mm wing span and universal triangular angle, it adapts flexibly to various roof pitches. Fabricated from SNI 4096:2007 certified Zinium steel for decades of rust resistance.',
  'nok genteng kencana adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap dan jurai luar genteng metal. didesain secara presisi mengikuti geometri atap genteng metal kencana, nok ini melindungi bangunan dari tempias air hujan, debu, dan hewan kecil. terbuat dari baja lapis zinium bersertifikasi sni 4096:2007 yang tahan karat puluhan tahun.':
    'KENCANA Metal Tile Ridge Cap is a vital accessory that seals peak ridges and hip intersections on metal tile roofs. Precision-matched to Kencana metal tile geometry, it shields structures from driving rain, dust, and pests. Made from SNI 4096:2007 certified Zinium steel for long-term corrosion resistance.',
  'nok spc kencana adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil. memiliki profil tekukan trapesium khusus (special profile cap) dengan lebar 385 mm dan tinggi 105 mm, nok ini memberikan kekakuan mekanis tinggi serta tampilan atap modern dan kokoh. diproduksi dari baja lapis zinium bersertifikasi sni 4096:2007 yang tahan korosi puluhan tahun.':
    'KENCANA SPC Ridge Cap seals roof peak gaps, defending buildings from dust, rain, and pests. Featuring a specialized trapezoidal bend (Special Profile Cap) measuring 385 mm wide and 105 mm high, it provides high rigidity and bold architectural aesthetics. Produced from SNI 4096:2007 certified Zinium steel.',
  'turbin ventilator kencana hadir sebagai solusi ventilasi alami yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan seperti pabrik, gudang, dan ruang produksi. dirancang khusus untuk mengeluarkan udara panas dan pengap tanpa memerlukan energi listrik, produk ini menawarkan kinerja hemat energi yang sekaligus ramah lingkungan. bebas perawatan dan tahan karat sepanjang masa.':
    'KENCANA Turbine Ventilator is an efficient zero-energy natural ventilation solution that improves airflow in factories, warehouses, and workshops. Specially designed to exhaust hot, humid air without electricity, offering eco-friendly, maintenance-free, and rust-resistant cooling.',
  'dirancang sebagai komponen utama rangka baja ringan dengan ketebalan pasti dan kualitas terukur untuk memberikan struktur yang kuat dan stabil. cocok digunakan pada rangka atap dan kuda-kuda baja ringan yang membutuhkan presisi, ketahanan, dan performa jangka panjang.':
    'Engineered as the primary structural component for lightweight steel framing with guaranteed thickness and certified quality for maximum stability. Ideal for roof trusses demanding dimensional precision, durability, and long-term structural performance.',
  'dirancang sebagai komponen pendukung rangka atap dengan bentuk asimetris yang memberikan tumpuan lebih stabil untuk pemasangan genteng. desain presisinya membantu menjaga posisi genteng tetap rapi dan memperkuat struktur atap.':
    'Engineered as a roof framing support with an asymmetrical profile that provides superior stability for roof tile seating. Its precision geometry maintains uniform tile alignment and reinforces the roof structure.',
  'shadow line kencana adalah profil baja ringan berbentuk z yang dirancang khusus untuk menciptakan efek celah tali air (shadow line) rapi dan modern di sekeliling dinding tepi plafon. membantu mencegah retak rambut akibat muai susut dinding dan memberikan kesan plafon melayang (floating ceiling) yang mewah.':
    'KENCANA Shadow Line is a Z-shaped steel profile designed to create a crisp architectural shadow reveal along perimeter ceiling walls. Prevents hairline cracks caused by wall expansion and gives ceilings an elegant floating effect.',
  'genteng cakra kencana merupakan genteng metal inovatif dengan profil multi-gelombang lengkung simetris yang kokoh. dirancang khusus untuk iklim tropis dengan curah hujan tinggi, gelombang genteng cakra mampu mengalirkan volume air besar dengan lancar tanpa risiko tampias. tersedia dalam pilihan finishing berpasir alami (rocky) peredam bising serta pilihan warna color coated berkualitas prima.':
    'KENCANA Cakra Metal Roof Tile features a multi-wave symmetrical curved profile. Specially engineered for high-rainfall tropical climates, its deep wave channels discharge large water volumes smoothly without splash. Available in stone-coated rocky finish for rain noise dampening as well as vibrant color coated finishes.',
  'genteng klasik kencana adalah genteng metal berkualitas tinggi dengan profil gelombang tradisional yang elegan dan tak lekang oleh waktu. dibuat dari baja lapis zinium bersertifikasi sni 4096:2007, genteng ini memiliki bobot hanya 1/10 dari genteng beton konvensional, menjadikannya pilihan paling aman untuk wilayah rawan gempa dan kawasan bertanah gambut. dilengkapi alur kapiler anti-bocor serta daya tahan terhadap karat, rayap, dan cuaca ekstrem.':
    'KENCANA Classic Metal Roof Tile delivers timeless traditional tile aesthetics with modern steel performance. Weighing only 1/10 of conventional concrete tiles, it is the safest choice for seismic zones and soft soils. Features anti-leak capillary grooves with total resistance to rust, termites, and extreme weather.',
  'genteng rocky kencana merupakan perpaduan antara genteng metal berbahan dasar baja lapis zinium berkualitas tinggi dengan finishing taburan pasir batu alam alami. lapisan pasir ini secara aktif meredam suara gemuruh hujan deras tropis dan memantulkan radiasi panas matahari, menciptakan ruangan yang lebih sejuk dan hening. dilengkapi alur kapiler ganda pada overlapping untuk menjamin atap bebas rembesan dan tidak bocor.':
    'KENCANA Rocky Metal Roof Tile combines high-grade Zinium steel with natural stone granule coating. The stone finish dampens heavy tropical rain noise and reflects solar heat radiation, keeping interiors cool and quiet. Features double capillary overlap grooves ensuring 100% leak-proof reliability.',
  'genteng tora-tora kencana dirancang khusus dengan profil cekungan gelombang ekstra besar setinggi 25 mm yang memberikan kapasitas debit aliran air hujan tertinggi di kelasnya. desain lekukan yang kokoh dan aerodinamis dipadu dengan sistem kuncian overlap mekanis rapat mencegah kebocoran akibat daya kapiler dan terpaan angin badai tropis. dibuat dari baja lapis zinium bersertifikasi sni 4096:2007 yang tahan korosi dan tahan lama.':
    'KENCANA Tora-Tora Metal Roof Tile is designed with extra-large 25 mm deep wave valleys providing top-tier water runoff discharge. Its aerodynamic contours and tight mechanical overlap locking prevent capillary leaks and storm-driven rain seepage. Made from SNI-certified Zinium steel for maximum durability.',
  'nok atap lengkung kencana adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap melengkung. diproduksi dengan mesin crimping berteknologi tinggi, nok ini dirancang khusus untuk mengikuti profil busur atap atau kanopi lengkung, melindungi bangunan dari debu, tempias air hujan, dan hewan kecil. terbuat dari baja lapis zinium bersertifikasi sni 4096:2007 yang tahan korosi puluhan tahun.':
    'KENCANA Curved Roof Ridge Cap is an essential accessory that seals peak seams on curved roofs and barrel-vault canopies. Produced using advanced crimping machines to match curved roof contours, defending buildings against dust, rain, and pests. Made from SNI 4096:2007 certified Zinium steel.',
  'nok bulat kencana adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap dan jurai luar bangunan. menghadirkan profil lengkung setengah lingkaran yang elegan dan aerodinamis, nok ini memecah terpaan angin badai serta melindungi bangunan dari debu, air hujan, dan hewan kecil. diproduksi dari baja lapis zinium bersertifikasi sni 4096:2007 yang tahan karat puluhan tahun.':
    'KENCANA Round Ridge Cap seals peak ridges and hips with an elegant, aerodynamic semi-circular profile that breaks wind gusts and protects buildings from dust, rain, and pests. Fabricated from SNI 4096:2007 certified Zinium steel for decades of rust resistance.',
  'nok cropping kencana adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak bubungan atap. dibuat dengan profil lekukan cropping yang pas untuk lembaran atap bergelombang, nok ini melindungi bangunan secara maksimal dari tempias air hujan, debu jalanan, serta gangguan hewan kecil. diproduksi dari baja lapis zinium bersertifikasi sni 4096:2007 yang tahan korosi puluhan tahun.':
    'KENCANA Cropping Ridge Cap seals ridge peaks with specialized cropped indentations that interlock seamlessly with corrugated roof profiles, defending structures against rain, dust, and pests. Produced from SNI 4096:2007 certified Zinium steel.'
,
  'airclad berfungsi sebagai lapisan pelindung dinding bangunan dari berbagai elemen eksternal seperti cuaca buruk (hujan, panas, angin), polusi, dan kerusakan fisik. mampu mengubah tampilan bangunan secara keseluruhan dan memberikan nilai estetika yang tinggi pada fasad modern.':
    'Airclad serves as a protective exterior building wall layer shielding against severe weather (rain, heat, wind), environmental pollution, and physical impacts. Transforms the overall building envelope while delivering prestigious architectural aesthetics.',
  'model atap yang bisa dilengkung, menyesuaikan dengan bentuk atap atau kanopi melengkung. dilengkapi alur pengaman sehingga aman dari kebocoran saat dipasang walaupun produk sudah dilengkungkan secara crimping di pabrik.':
    'Curved roofing model custom-formed to follow barrel vault and curved canopy geometries. Features integrated capillary safety grooves ensuring 100% leak-free performance even after factory crimp-curving.',
  'ecosnap dirancang dengan profil gelombang sayap inovatif yang berfungsi sebagai pengait presisi ke fixing snap dan lembaran atap berikutnya. dengan lebar kompak tidak sampai setengah meter (445 mm), atap ini sangat praktis dan cepat dipasang. sistem fixing snap tersembunyi memastikan permukaan luar bebas dari lubang sekrup, menghasilkan tampilan garis vertikal modern yang rapi sekaligus perlindungan 100% anti-bocor.':
    'Ecosnap is designed with an innovative standing seam rib that hooks with precision into fixing snap brackets and adjacent sheets. With a compact width under half a meter (445 mm), installation is fast and practical. Concealed snap fixing ensures external surfaces are completely free from screw holes, delivering sleek vertical architectural lines and 100% leak-proof reliability.',
  'atap 10 gelombang (kr10) ini sesuai untuk bangunan dengan bentangan lebar dan sudut kemiringan landai. atap kr9, kr10, dan kr12 dapat dipesan sesuai kebutuhan ukuran proyek sehingga lebih hemat material dan cepat dalam pemasangan. dilengkapi alur pengaman yang menjadikan produk ini aman dari kebocoran.':
    'The 10-wave roof (KR10) is engineered for wide-span buildings and low-pitch slopes. KR9, KR10, and KR12 can be ordered custom-cut to project length specifications for maximum material savings and fast assembly. Equipped with capillary grooves for verified leak protection.',
  'dirancang sebagai solusi atap baja ringan tahan karat dengan profil dua belas gelombang yang membantu mengoptimalkan aliran air hujan melalui jalur yang lebih efektif. memberikan perlindungan optimal dengan performa atap yang andal.':
    'Engineered as a rust-resistant lightweight steel roof solution with 12 dense ribs optimizing rainwater drainage through highly effective channels. Delivers dependable weather protection and structural reliability.',
  'dirancang sebagai solusi atap baja ringan tahan karat dengan profil sembilan gelombang yang lebih rapat untuk membantu mengoptimalkan aliran air hujan. memberikan perlindungan lebih dengan karakter atap yang kuat dan tegas.':
    'Engineered as a rust-resistant lightweight steel roof solution with 9 densely spaced waves to optimize rainwater discharge. Provides superior weather defense with a bold, rigid profile aesthetic.',
  'menggabungkan fungsi perlindungan dan nilai estetika melalui atap baja ringan berbentuk lengkung. desain kelopak yang khas memberikan karakter visual yang elegan sekaligus memperkaya tampilan arsitektur bangunan.':
    'Combines functional weather protection and aesthetic charm via curved lightweight steel roofing. Its distinctive floral petal motif imparts elegant visual character while enriching architectural facade design.'
}
export const SHOWCASE_ITEMS_EN: ProductTextMap = {
  'tampungan area atap lebih luas & kokoh': 'Wider & Sturdier Roof Drainage Capacity',
  'sambungan rapat anti-bocor': 'Tight Leak-Proof Seam Overlap',
  'daya alir optimal tanpa genangan': 'Optimal Flow Without Water Puddles',
  'alur pengaman anti-tampias': 'Safety Groove Against Water Splash',
  'tahan beban angin kuat': 'Resistant to Heavy Wind Loads',
  'sistem klip bebas lubang baut': 'Boltless Concealed Clip-Lock System',
  'estetika garis modern arsitektural': 'Modern Architectural Line Aesthetics',
  'peredaman suara & panas maksimal': 'Maximum Heat & Sound Damping',
  'material zinium tahan karat': 'Anti-Corrosion Zinium Steel',
  'profil gelombang presisi tinggi': 'High-Precision Wave Profile',
  'overlap sempurna anti merembes': 'Capillary Barrier Overlap',
  'meredam panas': 'Heat Dampening',
  'ruangan lebih sejuk': 'Cooler Room',
  'anti rayap': '100% Termite Proof'
}

// 8. Type Application Descriptions
export const TYPE_APPLICATIONS_EN: ProductTextMap = {
  'perumahan residensial, pergudangan modern, ruko komersial, gedung perkantoran, dan proyek infrastruktur publik.':
    'Residential housing, modern warehousing, commercial shophouses, office buildings, and public infrastructure projects.',
  'bangunan industri, pabrik manufaktur, gudang logistik, dan fasilitas komersial skala besar.':
    'Industrial buildings, manufacturing plants, logistics warehouses, and large-scale commercial facilities.',
  'perumahan, kanopi, garasi, dan bangunan komersial modern.':
    'Residential homes, canopies, carports, and modern commercial buildings.',
  'bangunan residensial, vila, perkantoran, dan fasilitas umum.':
    'Residential buildings, villas, offices, and public facilities.',
  'rangka atap rumah tinggal, ruko, gedung sekolah, rumah sakit, dan fasilitas publik.':
    'Roof trusses for residential homes, shophouses, schools, hospitals, and public facilities.',
  'plafon gypsum, kalsiboard, pvc pada rumah tinggal, gedung bertingkat, dan perkantoran.':
    'Gypsum, calciboard, and PVC ceilings in residential homes, multi-story buildings, and offices.',
  'partisi ruangan kering untuk kantor, hotel, rumah sakit, dan apartemen.':
    'Drywall partitions for offices, hotels, hospitals, and apartments.',
  'dak lantai komposit beton pada gedung bertingkat, ruko, dan rumah tinggal.':
    'Composite concrete floor decking for multi-story buildings, shophouses, and residential homes.',
  'saluran drainase air hujan untuk bangunan rumah tinggal, ruko, gudang, dan pabrik.':
    'Rainwater drainage channels for residential homes, shophouses, warehouses, and factories.',
  'insulasi peredam panas atap untuk hunian, gudang, pabrik, peternakan, dan bangunan komersial.':
    'Thermal roof insulation for residential homes, warehouses, factories, livestock farms, and commercial buildings.',
  'kerangka rumah tanaman, perkebunan hidroponik, dan pembibitan pertanian modern.':
    'Greenhouse frames, hydroponic plantations, and modern agricultural nurseries.'
,
  'fasad gedung komersial, dinding luar pabrik modern, pelapis dinding ruko, dan dinding ventilasi ruang genset/mesin.': 'Commercial facades, factory exterior walls, shophouse cladding, and generator/machinery room ventilation louvers.',
  'kanopi lengkung ruko, teras hunian modern, shelter halte bus, dan walkway gedung perkantoran.': 'Shophouse curved canopies, modern home terraces, bus shelter canopies, and office building walkways.',
  'kubah gedung serbaguna, hanggar bandara, fasilitas olahraga, dan struktur atap busur bentang lebar.': 'Multipurpose hall domes, airport hangars, indoor sports complexes, and long-span barrel-vault roofs.',
  'atap hunian modern, fasad vertikal bangunan, kanopi komersial, vila resort, dan paviliun minimalis berestetika tinggi.': 'Modern residences, architectural vertical facades, commercial canopies, resort villas, and minimalist pavilions.',
  'bangunan industri bentangan lebar, gudang komersial, pabrik manufaktur, ruko, dan perumahan sudut landai.': 'Wide-span industrial structures, commercial warehouses, manufacturing plants, shophouses, and low-pitch roofs.',
  'proyek bentang lebar industri, pabrik manufaktur, gudang logistik, ruko komersial, dan kanopi ekstra luas.': 'Wide-span industrial projects, manufacturing plants, logistics hubs, commercial shophouses, and extra-wide canopies.',
  'atap hunian perumahan, ruko, garasi carport, shelter fasilitas umum, dan kanopi minimalis modern.': 'Residential housing roofs, shophouses, carports, public shelter facilities, and modern minimalist canopies.',
  'bangunan bentangan lebar, gudang komersial, pabrik, dan perumahan sudut landai.': 'Wide-span buildings, commercial warehouses, factories, and low-pitch residential roofing.',
  'proyek skala luas industri, kanopi ekstra lebar, dan pergudangan logistik dengan produktivitas perakitan tinggi.': 'Large-scale industrial developments, extra-wide canopies, and logistics warehouses demanding high assembly speed.',
  'kanopi carport rumah tinggal, teras hunian tropis, gazebo taman, paviliun kafe, dan selasar bangunan komersial.': 'Residential carports, tropical home terraces, garden gazebos, cafe pavilions, and commercial walkways.',
  'bangunan industri bentang lebar, pabrik manufaktur, gudang logistik, dan fasilitas komersial.': 'Wide-span industrial buildings, manufacturing plants, logistics warehouses, and commercial facilities.',
  'atap bentang lebar, bangunan industri, pabrik, dan kanopi komersial dengan kemiringan sangat landai.': 'Wide-span roofing, industrial buildings, manufacturing plants, and commercial canopies with very low slope.',
  'gudang logistik dan pabrik manufaktur skala besar dengan kecepatan pemasangan dan produktivitas tinggi.': 'Large-scale logistics warehouses and manufacturing factories requiring rapid assembly and high productivity.',
  'kanopi carport, teras rumah minimalis, selasar pertokoan, shelter parkir, dan atap hunian modern.': 'Carport canopies, minimalist home terraces, retail arcades, parking shelters, and modern residential roofs.',
  'bangunan industri menengah, pabrik, gudang, kanopi ruko, workshop, dan gedung serbaguna berbentang sedang.': 'Medium industrial buildings, factories, warehouses, shophouse canopies, workshops, and multipurpose halls.',
  'proyek bentang ekstra lebar, hangar logistik, pabrik skala besar, dan struktur atap lengkung crimping dengan produktivitas tinggi.': 'Extra-wide span projects, logistics hangars, mega-factories, and crimped curved roof structures with high efficiency.',
  'atap pabrik, pergudangan modern, kanopi fasilitas publik, gedung komersial, dan dinding cladding industri.': 'Factory roofs, modern warehousing, public facility canopies, commercial buildings, and industrial cladding.',
  'bangunan peternakan modern, fasilitas pertanian, hunian tropis klasik, kanopi teras, dan cladding arsitektural.': 'Modern livestock farms, agricultural facilities, classic tropical homes, terrace canopies, and architectural cladding.',
  'bangunan industri bentang lebar, gudang logistik, pabrik dengan debit curah hujan tinggi, dan kanopi komersial sudut landai.': 'Wide-span industrial buildings, logistics warehouses, factories with heavy rainfall exposure, and low-pitch canopies.',
  'pabrik kimia, gudang pupuk, kanopi hunian mewah, peternakan modern, workshop industri, dan bangunan di pesisir pantai.': 'Chemical plants, fertilizer storage, luxury residential canopies, modern livestock farms, and coastal coastal structures.',
  'panjang 4 meter — ekonomis dan ideal untuk kanopi, garasi, dan atap rumah tinggal.': 'Length 4 Meters — Economical and ideal for residential carports, canopies, and home roofing.',
  'panjang 4 meter — ketebalan ekstra untuk pabrik industri, pergudangan, dan gedung bentang lebar.': 'Length 4 Meters — Heavy-duty thickness for industrial factories, warehousing, and wide-span commercial buildings.',
  'panjang 3 meter — cocok untuk genteng metal tipe klasik dan finishing warna halus mengkilap.': 'Length 3 Meters — Ideal for Classic metal roof tiles and smooth glossy color finishes.',
  'panjang 3 meter — dilengkapi taburan pasir batu alam alami, serasi untuk genteng rocky dan cakra berpasir.': 'Length 3 Meters — Natural stone granule finish matching Rocky and Stone-Coated Cakra tiles.',
  'panjang 3 meter — ideal untuk kanopi komersial, ruko, dan bangunan bertingkat.': 'Length 3 Meters — Ideal for commercial canopies, shophouses, and multi-story structures.',
  'panjang 3 meter — ketebalan industri untuk pabrik manufaktur, gudang logistik, dan hanggar.': 'Length 3 Meters — Heavy industrial thickness for manufacturing plants, logistics hubs, and hangars.',
  'tinggi total 80 cm — standar terfavorit untuk pabrik, gudang industri, bengkel, dan peternakan modern.': 'Total Height 80 cm — Preferred standard for factories, industrial warehouses, workshops, and modern farms.',
  'format kompak untuk atap rumah tinggal, ruko, restoran, dan dapur komersial.': 'Compact format for residential homes, shophouses, restaurants, and commercial kitchens.',
  'panjang 6.00 meter — pilihan ideal untuk rangka kuda-kuda utama rumah tinggal, ruko, perumahan, dan gedung berbentang standar.': 'Length 6.00 Meters — Ideal choice for primary roof trusses of residential homes, shophouses, and standard buildings.',
  'panjang 6.00 meter — flens sayap ekstra lebar memberikan ruang pemasangan sekrup sds yang lebih leluasa dan cengkeraman mantap.': 'Length 6.00 Meters — Extra-wide flange provides ample room for SDS screw placement and sturdy grip.',
  'panjang 6.00 meter — profil ekstra kokoh untuk struktur rangka kuda-kuda bentang lebar, gedung olahraga, dan tumpuan genteng berat (keramik/beton).': 'Length 6.00 Meters — Extra-rigid profile for long-span trusses, sports halls, and heavy concrete/ceramic tile loads.',
  'panjang 6 meter — dudukan genteng metal berpasir, genteng metal polos, dan atap gelombang ringan.': 'Length 6 Meters — Batten support for stone-coated tiles, smooth metal tiles, and light corrugated roofs.',
  'panjang 6 meter — profil serbaguna terlaris untuk genteng metal, bitumen, dan genteng keramik pada proyek perumahan.': 'Length 6 Meters — Best-selling multipurpose batten for metal, bitumen, and ceramic tiles on housing projects.',
  'panjang 6 meter — tumpuan genteng beton dan keramik berat dengan daya topang ekstra besar saat diinjak teknisi.': 'Length 6 Meters — Sturdy heavy tile batten supporting technician foot traffic without deflection.',
  'panjang 3.00 m — pilihan minimalis untuk rumah tinggal, kamar tidur, dan apartemen.': 'Length 3.00 M — Minimalist choice for residential homes, bedrooms, and apartment ceilings.',
  'panjang 3.00 m — profil kokoh untuk area komersial, gedung kantor, ruko, dan koridor ruang publik.': 'Length 3.00 M — Rigid profile for commercial areas, office buildings, shophouses, and public corridors.',
  'panjang 3.00 m — profil ekstra rigid untuk hotel bintang lima, mall, auditorium, dan bangunan bertingkat.': 'Length 3.00 M — Extra-rigid reveal profile for luxury hotels, shopping malls, auditoriums, and towers.',
  '385 x 800 mm — fleksibel untuk bidang atap bersudut curam, kanopi, atau atap dormer.': '385 x 800 mm — Flexible format for steep roof planes, canopies, or dormer roofs.',
  '770 x 800 mm — paling populer untuk rumah tinggal, villa, dan ruko, instalasi lebih cepat dan sambungan lebih sedikit.': '770 x 800 mm — Most popular for homes, villas, and shophouses: faster installation and fewer overlap joints.',
  '385 x 800 mm — fleksibel untuk bidang atap bersudut bervariasi, perumahan, atap teras, dan kanopi.': '385 x 800 mm — Adaptable module for complex roof planes, housing developments, terrace roofs, and canopies.',
  '770 x 800 mm — ukuran standar terfavorit untuk atap hunian utama, meminimalkan sambungan lembaran dan mempercepat pemasangan.': '770 x 800 mm — Preferred standard size for primary residential roofs, minimizing seams and speeding up installation.',
  '385 x 800 mm — praktis untuk atap sudut bervariasi, area kanopi, teras, dan bangunan bernuansa alam.': '385 x 800 mm — Practical for multi-angle roofs, canopy areas, terraces, and eco-architecture.',
  '770 x 800 mm — modul terpopuler untuk atap hunian premium, villa, dan perumahan modern, pemasangan lebih efisien.': '770 x 800 mm — Popular module for premium residences, villas, and modern housing with efficient assembly.',
  '385 x 800 mm — ideal untuk bidang atap sudut variatif, atap teras, kanopi bertingkat, dan area dormer.': '385 x 800 mm — Ideal for varied roof angles, terrace roofing, multi-tier canopies, and dormers.',
  '770 x 800 mm — format paling efisien untuk atap rumah tinggal dan perumahan modern, pemasangan lebih cepat dengan sedikit sambungan.': '770 x 800 mm — Most efficient format for residential homes and modern housing, fast assembly with fewer seams.',
  'panjang 0.55 meter — digunakan untuk atap lengkung kanopi perumahan, carport, dan walkway.': 'Length 0.55 Meters — Used for curved canopy roofing, residential carports, and walkways.',
  'radius kelengkungan custom — untuk gelanggang olahraga, kubah industri, dan hanggar.': 'Custom curvature radius — For sports complexes, industrial barrel vaults, and hangars.',
  'panjang 0.90 meter — finishing cat mengkilap pilihan warna zinium untuk atap modern dan hunian asri.': 'Length 0.90 Meters — Glossy color coated finish in Zinium colors for modern residences.',
  'panjang 0.90 meter — finishing taburan pasir batu alam alami, serasi untuk atap genteng rocky dan peredam bising.': 'Length 0.90 Meters — Natural stone granule finish matching Rocky metal tiles for sound damping.',
  'panjang 6 meter — ukuran standar ideal untuk pabrik, gudang, dan bangunan industri bentang luas.': 'Length 6 Meters — Ideal standard length for factories, warehouses, and wide-span industrial facilities.',
  'panjang sesuai kebutuhan proyek — meminimalkan sisa potongan pada bangunan ruko, kanopi, dan hunian.': 'Custom cut-to-length as needed — Minimizes off-cuts on shophouses, canopies, and residences.'
}

// 9. Accessories
export const ACCESSORY_NAMES_EN: ProductTextMap = {
  'self drilling screw (sds) kencana': 'KENCANA Self Drilling Screw (SDS)',
  'baut pengikat ber-ring epdm': 'Fastener Screw with EPDM Washer Ring',
  'insulasi peredam panas & suara': 'Thermal & Acoustic Shield Insulation',
  'nok c-ridge zinium': 'Zinium C-Ridge Cap',
  'talang jurai zinium': 'Zinium Valley Gutter',
  'spring clip kencana': 'KENCANA Spring Clip',
  'rel spring clip kencana': 'KENCANA Spring Clip Channel',
  'bracket hanger talang': 'Gutter Bracket Hanger',
  'corong drop outlet': 'Drop Outlet Funnel',
  'downpipe zinium': 'Zinium Vertical Downpipe',
  'elbow belokan talang': 'Gutter Elbow Joint',
  'baut sds ruspert anti karat': 'Ruspert Anti-Corrosion SDS Screw',
  'nok & flashing zinium': 'Zinium Ridge Cap & Flashing',
  'kencana bubble insulation': 'KENCANA Bubble Insulation',
  'sistem talang air zinium': 'Zinium Rainwater Gutter System'
}

export const ACCESSORY_DESCS_EN: ProductTextMap = {
  'baut sds berderat tajam dengan washer epdm untuk mengikat kencang pada reng gording tanpa risiko kebocoran.':
    'Sharp-threaded SDS screw with EPDM washer for secure fastening to purlins without leak risks.',
  'peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan serta meredam suara hujan.':
    'Double-sided aluminium foil bubble insulation to maintain cool indoor temperatures and dampen rain noise.',
  'nok standar (c-ridge) dan flashing kustom berbahan zinium presisi tinggi untuk menutup pertemuan atap agar 100% kedap air.':
    'Standard C-Ridge and custom flashings made from high-precision Zinium to seal roof intersections 100% waterproof.',
  'sekrup self-drilling dengan coating ruspert tahan korosi hingga 1000 jam salt spray test, dilengkapi washer epdm fleksibel kedap air.':
    'Self-drilling screws with Ruspert coating corrosion-resistant up to 1000 hours salt spray test, with flexible EPDM waterproof washers.',
  'peredam radiasi panas matahari dengan reflective double foil dan gelembung udara untuk menjaga suhu ruangan sejuk serta meredam suara hujan.':
    'Solar heat radiation barrier with reflective double foil and air bubbles to keep room temperatures cool and muffle rain noise.',
  'saluran talang kotak presisi dengan corong, sambungan elbow, dan gantungan kokoh untuk mengalirkan air hujan deras secara efisien.':
    'Precision square gutter system with drop outlets, elbow joints, and sturdy hangers for efficient heavy rain flow.',
  'penutup sambungan bubungan atap presisi untuk mencegah tampias dan kebocoran air hujan.':
    'Precision roof ridge intersection cap to prevent water splash and rainwater leaks.',
  'saluran pertemuan lembah dua bidang atap berbahan zinium tahan karat dengan daya tampung air optimal.':
    'Anti-rust Zinium valley channel for two intersecting roof planes with optimal water capacity.',
  'kawat zigzag baja lentur untuk mengunci plastik uv pada profil rel spring clip secara kencang dan rapi.':
    'Flexible steel zigzag wire to lock UV plastic film into spring clip channels tightly and neatly.',
  'kanal baja lapis galvanis sebagai rel dudukan plastik uv dan spring clip pada kerangka greenhouse.':
    'Galvanized steel channel serving as mounting rail for UV plastic and spring clips on greenhouse frames.'
}

// 10. Installation Steps
export const INSTALLATION_STEPS_EN: ProductTextMap = {
  'mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.':
    'Begin installation from the lower roof edge following the slope towards the ridge peak.',
  'kunci sambungan overlap samping dengan sekrup sds kencana setiap tumpuan gording reng.':
    'Fasten lateral overlap seams with Kencana SDS screws at every purlin / batten support.',
  'gunakan penutup bubungan (nok c-ridge zinium) yang kompatibel untuk hasil akhir yang kedap air.':
    'Use compatible ridge caps (Zinium C-Ridge Nok) for a watertight finish.',
  'pastikan ring karet epdm terpasang pas tanpa terlampau ditekan agar tidak pecah atau bocor.':
    'Ensure the EPDM rubber washer is snug without over-tightening to avoid cracking or leaks.',
  'potong lembaran baja ringan menggunakan gunting manual (aviation snip) atau nibbler, hindari gerinda potong panas.':
    'Cut lightweight steel sheets using manual aviation snips or nibblers; avoid abrasive hot-friction grinders.',
  'pasang insulasi peredam panas di atas gording sebelum lembaran atap dipasang untuk hasil isolasi termal maksimal.':
    'Lay thermal insulation over purlins before installing roof sheets for maximum thermal barrier performance.',
  'pasang reng dengan jarak bentang yang sesuai spesifikasi teknis jenis atap atau genteng yang digunakan.':
    'Install battens at spacing intervals matching the technical specifications of the roof sheet or tile.',
  'pastikan kelurusan dan kerataan rangka sebelum memasang sekrup pengikat.':
    'Verify framing alignment and squareness before fastening screws.'
}

/**
 * Universal text translation helper
 * Checks dictionaries, normalizes casing/whitespace, and handles standard patterns.
 */
export function translateProductText(text?: string, locale: string = 'id', fallback?: string): string {
  if (!text) return fallback || ''
  if (locale !== 'en') return text

  const clean = text.trim()
  const lower = clean.toLowerCase()

  // 1. Direct dictionary matches
  if (FEATURE_TITLES_EN[lower]) return FEATURE_TITLES_EN[lower]
  if (FEATURE_DESCS_EN[lower]) return FEATURE_DESCS_EN[lower]
  if (SPEC_LABELS_EN[lower]) return SPEC_LABELS_EN[lower]
  if (SPEC_VALUES_EN[lower]) return SPEC_VALUES_EN[lower]
  if (COLOR_NAMES_EN[lower]) return COLOR_NAMES_EN[lower]
  if (TECHNICAL_BANNERS_EN[lower]) return TECHNICAL_BANNERS_EN[lower]
  if (INTRO_HEADINGS_EN[lower]) return INTRO_HEADINGS_EN[lower]
  if (INTRO_DESCRIPTIONS_EN[lower]) return INTRO_DESCRIPTIONS_EN[lower]
  if (SHOWCASE_ITEMS_EN[lower]) return SHOWCASE_ITEMS_EN[lower]
  if (TYPE_APPLICATIONS_EN[lower]) return TYPE_APPLICATIONS_EN[lower]
  if (ACCESSORY_NAMES_EN[lower]) return ACCESSORY_NAMES_EN[lower]
  if (ACCESSORY_DESCS_EN[lower]) return ACCESSORY_DESCS_EN[lower]
  if (INSTALLATION_STEPS_EN[lower]) return INSTALLATION_STEPS_EN[lower]

  // Colon suffix handling (e.g., "Lebar Efektif:" -> "Effective Width:")
  if (clean.endsWith(':')) {
    const withoutColon = clean.slice(0, -1).trim()
    const translated = translateProductText(withoutColon, locale)
    if (translated && translated.toLowerCase() !== withoutColon.toLowerCase()) {
      return translated + ':'
    }
  }

  // 2. Pattern-based translations
  // Tipe 1 / Tipe 2 / Tipe 3
  if (/^tipe\s+(\d+)$/i.test(clean)) {
    return clean.replace(/^tipe\s+(\d+)$/i, 'Type $1')
  }

  // Size (PxL) -> Size (LxW)
  if (/size\s*\(pxl\)/i.test(clean)) {
    return clean.replace(/size\s*\(pxl\)/i, 'Size (LxW)')
  }

  // Hingga X -> Up to X
  if (/^hingga\s+/i.test(clean)) {
    return clean.replace(/^hingga\s+/i, 'Up to ')
  }

  // Sesuai pesanan... -> Made to order...
  if (/sesuai pesanan/i.test(clean)) {
    return clean.replace(/sesuai pesanan/i, 'Made to order')
  }

  // Tegangan leleh minimum -> Minimum yield strength
  if (/tegangan leleh minimum/i.test(clean)) {
    let replaced = clean.replace(/tegangan leleh minimum/i, 'Minimum yield strength')
    replaced = replaced.replace(/baja mutu tinggi/i, 'High Tensile Steel')
    return replaced
  }

  // Baja Lapis Seng Aluminium -> Zinc-Aluminium Coated Steel
  if (/baja lapis seng aluminium/i.test(clean)) {
    return clean.replace(/baja lapis seng aluminium/i, 'Zinc-Aluminium Coated Steel')
  }

  // Standar Teknis Resmi -> Official Technical Specifications
  if (/standar teknis resmi/i.test(clean)) {
    return 'OFFICIAL TECHNICAL SPECIFICATIONS'
  }

  // Tabel Spesifikasi -> Specification Table
  if (/tabel spesifikasi/i.test(clean)) {
    return 'OFFICIAL SPECIFICATION MATRIX'
  }

  // Matriks Spesifikasi -> Specification Matrix
  if (/matriks spesifikasi/i.test(clean)) {
    return clean.replace(/matriks spesifikasi/i, 'Specification Matrix')
  }

  // Membangun Negeri Bersama KENCANA
  if (/membangun negeri bersama kencana/i.test(clean)) {
    return 'Building the Nation Together with KENCANA'
  }

  // Gambar Teknis -> Technical Drawing
  if (/gambar teknis/i.test(clean)) {
    return clean.replace(/gambar teknis/i, 'Technical Drawing')
  }

  // Varian Terpilih -> Selected Variant
  if (/varian terpilih/i.test(clean)) {
    return 'Selected Variant'
  }

  // Indikator Presisi KENCANA -> KENCANA Precision Indicator
  if (/indikator presisi kencana/i.test(clean)) {
    return 'KENCANA Precision Indicator'
  }

  // Warna sesuai pemesanan -> Colors available upon request
  if (/warna sesuai pemesanan/i.test(clean)) {
    return clean.replace(/warna sesuai pemesanan/i, 'Colors available upon request')
  }

  return fallback || text
}
