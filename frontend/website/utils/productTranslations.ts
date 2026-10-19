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
  'tinggi kaki': 'Leg Height'
}

export const SPEC_VALUES_EN: ProductTextMap = {
  'sesuai pesanan, di atas 14 m bisa ros': 'Made to order (lengths >14 m rolled on site via ROS)',
  'sesuai pesanan': 'Made to order',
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
  'green-earth': 'Green-Earth Certified'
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
}

// 7. Showcase Items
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
  if (SHOWCASE_ITEMS_EN[lower]) return SHOWCASE_ITEMS_EN[lower]
  if (TYPE_APPLICATIONS_EN[lower]) return TYPE_APPLICATIONS_EN[lower]
  if (ACCESSORY_NAMES_EN[lower]) return ACCESSORY_NAMES_EN[lower]
  if (ACCESSORY_DESCS_EN[lower]) return ACCESSORY_DESCS_EN[lower]
  if (INSTALLATION_STEPS_EN[lower]) return INSTALLATION_STEPS_EN[lower]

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
    return clean.replace(/tegangan leleh minimum/i, 'Minimum yield strength')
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

  return fallback || text
}
