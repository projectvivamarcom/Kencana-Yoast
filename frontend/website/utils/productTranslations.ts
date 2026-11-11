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
  // Kanal C & Reng Asimetris
  'material baja lapis zinc–aluminium': 'Zinc–Aluminium Coated Steel Material',
  'material baja lapis zinc-aluminium': 'Zinc-Aluminium Coated Steel Material',
  'tahan karat & rayap': 'Rust & Termite Resistant',
  'tahan karat dan rayap': 'Rust & Termite Resistant',
  'lebih hemat daripada kayu': 'More Cost-Effective than Wood',
  'free jasa konsultasi & estimasi perhitungan struktur rangka atap': 'Free Roof Truss Structural Consultation & Calculation Estimation',
  'free jasa konsultasi & estimasi perhitungan rangka atap': 'Free Roof Truss Structural Consultation & Calculation Estimation',

  'pemasangan lebih praktis': 'More Practical Installation',
  'tahan berbagai cuaca': 'Weather Resistant',
  'jepitan lebih rapat': 'Tighter Clamping Grip',
  'tahan karat dengan lapisan aluminium-zinc': 'Rust-Resistant with Aluminium-Zinc Coating',
  'pemasangan cepat & praktis': 'Fast & Practical Installation',
  'pemasangan cepat dan praktis': 'Fast & Practical Installation',
  'lebih ringan & hemat struktur': 'Lighter & Structural Savings',
  'lebih ringan dan hemat struktur': 'Lighter & Structural Savings',
  'anti bocor & tahan karat, tahan panas, redam suara': 'Leak-Proof & Rust-Resistant, Heat-Insulated, Sound-Dampening',
  'hemat biaya pemasangan & biaya konstruksi rangka atap hingga 50%': 'Save Installation & Roof Truss Construction Costs Up to 50%',
  'tahan kelembapan tinggi': 'High Moisture Resistance',
  'pemasangan praktis & cepat': 'Practical & Fast Installation',
  'cegah tampias hujan': 'Prevents Rain Splash',
  'ukuran custom': 'Custom Size',
  'anti rayap': 'Termite Resistant',
  'awet': 'Durable',
  'bebas perawatan': 'Maintenance-Free',
  'pemasangan praktis': 'Practical Installation',
  'hemat cor beton hingga 18.31%': 'Saves Concrete Volume up to 18.31%',
  'ringan & praktis': 'Lightweight & Practical Handling',

  'baut pengikat ber-ring epdm': 'Fastener Screws with EPDM Ring Washers',
  'ekonomis': 'Economical & Cost-Effective',
  'tidak perlu dicat': 'No Painting Required (Pre-Coated)',
  'terdapat lubang support': 'Factory Pre-Punched Support Holes',
  'dapat dilas seperti cnp konvensional': 'Weldable Like Conventional CNP',
  'sudah memenuhi standart sii': 'SII & SNI Standard Compliant',
  'dilengkapi lubang trekstang pabrikasi presisi': 'Precision Factory Sag Rod Holes',
  'daya dukung beban berat konstruksi pergudangan': 'Heavy-Duty Load Capacity for Warehouses',
  'profil gording c-channel kokoh & tahan tekan': 'Rigid & Compression-Resistant C-Channel Purlins',
  'batang pengaku tarik sumbu gording': 'Purlin Axis Tension Stiffening Rod',
  'portal rangka struktur baja utama': 'Main Steel Structural Portal Frame',
  'baut struktural torsi pengencangan tinggi': 'High-Torque Structural Fastening Bolts',
  'pelindung oksidasi mild steel hitam': 'Black Mild Steel Oxidation Barrier',
  'ceiling': 'Ceiling',
  'louvre': 'Louvre',
  'pintu kamar mandi': 'Bathroom Door',
  'pintu ruangan': 'Interior Door',
  'pintu interior': 'Interior Door',
  'pintu ruangan kencana': 'KENCANA Interior Doors',
  'para - para': 'Para-Para Lattice',
  'motif sirip pengaku sebagai connector': 'Embossed Stiffener Ribs as Mechanical Connectors',
  'menahan luberan air beton cor': 'Prevents Wet Concrete Slurry Leakage',
  'hemat beton hingga 18.31%': 'Saves Concrete Volume up to 18.31%',
  'zero waste bekisting dan irit perancah': 'Zero Formwork Waste & Reduced Scaffolding',
  'sistem sambungan anti rembes ketika pengecoran beton': 'Anti-Leak Seam System During Concrete Pouring',
  'tahan korosi karena dilapisi dengan bahan zinc': 'Corrosion Resistant with Protective Zinc Coating',
  'teknologi terkini lebih rigid menggantikan bekisting kayu': 'Rigid Modern Technology Replacing Timber Formwork',
  'pemasangan praktis mempercepat proyek lantai bertingkat': 'Fast Installation Accelerating Multi-Story Projects',
  'sambungan overlap rapat mencegah kebocoran air semen': 'Tight Overlap Joints Preventing Cement Slurry Loss',
  'pelat penutup tepi cor floordeck': 'Floordeck Edge Concrete Closure Plate',
  'emboss sirip pengaku mengunci adukan beton cor lebih rigid': 'Embossed Stiffener Ribs Lock Concrete Slabs Rigidly',
  'hemat cor beton ±0.0235 m³/m² & tanpa perancah kayu rumit': 'Saves Concrete ±0.0235 m³/m² Without Complex Props',
  'sambungan rapat anti-bocor': 'Watertight Anti-Leak Interlocking Seams',
  'penyambungan': 'Precision Joint Connection',
  'plastik tidak rusak': 'Tear-Free Film Clamping',
  'lebih praktis dan tahan lama': 'Practical, Durable & Long-Lasting',
  'mencegah luberan semen cor': 'Prevents Concrete Slurry Spillover',
  'hasil pengecoran rapi & presisi': 'Neat & Accurate Slab Casting Finish',
  'material baja zinium g550': 'Zinium G550 High-Tensile Steel Material',
  'plat bondek komposit sirip pengaku': 'Composite Decking Plate with Stiffener Ribs',
  'floordeck bentang lebar beban berat': 'Heavy-Duty Long-Span Floordeck',
  'sekrup pengunci end stop ke floordeck': 'End Stop Locking Screws for Floordeck',
  'jaring kawat tulangan cor pelat': 'Welded Wire Mesh Slab Reinforcement',
  'efisiensi biaya dan waktu': 'Cost & Time Construction Efficiency',
  'fleksibilitas desain': 'Versatile Architectural Design Flexibility',
  'ringan namun kuat': 'Lightweight Yet High Strength',
  'suspensi klip cepat & presisi': 'Fast & Accurate Clip Suspension System',
  'baja zinium g550 berkekuatan tinggi': 'High-Tensile Zinium G550 Steel Grade',
  'perlindungan seng-aluminium': 'Zinc-Aluminium Alloy Protection BjLAS',
  'klip suspensi modular snap-on presisi': 'Precision Modular Snap-On Suspension Clip',
  'batang suspensi gantung dak beton': 'Concrete Slab Ceiling Suspension Rod',
  'pengatur ketinggian & pengunci suspensi': 'Leveling Adjuster & Suspension Lock',
  'siku penumpu perimeter dinding': 'Perimeter Wall Support Angle',
  'biaya pemasangan lebih efisien': 'Cost-Efficient Installation',
  'panjang sesuai kebutuhan': 'Custom Length to Project Requirements',
  'umur pakai lebih lama': 'Extended Lifetime Service',
  'tanpa pengecatan ulang': 'No Maintenance Repainting Needed',
  'anti jamur & rayap': 'Termite & Mildew Proof',
  'tahan karat berkualitas': 'Premium Rust-Resistant Coating',
  'menopang beban dengan stabil': 'Stable & Balanced Load Support',
  'siku penumpu perimeter dinding plafon': 'Ceiling Perimeter Wall Support Angle',
  'profil tali air plafon minimalis modern': 'Modern Minimalist Ceiling Shadow Gap Profile',
  'angkur pengikat gantungan ke dak beton': 'Ceiling Hanger Anchor to Concrete Slab',
  'batang pengaku sumbu lemah gording': 'Purlin Weak-Axis Stiffener Sag Rod',
  'balok rafter struktural portal utama': 'Main Portal Structural Rafter Beam',
  'plat kupingan baut sambungan balok': 'Beam Connection Bolted Cleat Plate',
  'penutup atap industri bentang lebar': 'Wide-Span Industrial Roof Covering',
  'emboss sirip pengaku antigeser': 'Anti-Slip Embossed Rib Stiffeners',
  'tanpa perancah kayu rumit': 'Eliminates Complex Wooden Props',
  'pelat penutup ujung gelombang floordeck': 'Floordeck Rib End Closure Plate',
  'jaring kawat baja las tulangan susut': 'Welded Steel Mesh Shrinkage Reinforcement',
  'sekrup pengikat floordeck ke balok baja': 'Decking Fastener Screws to Steel Beams',
  'baut angkur geser balok komposit': 'Composite Beam Shear Connector Studs',
  'tampungan area atap lebih luas & kokoh': 'Larger & Sturdier Water Drainage Capacity',
  'daya alir optimal tanpa genangan': 'Optimal Drainage Flow Without Ponding',
  'desain minimalis dan estetik': 'Minimalist & Aesthetic Architectural Design',
  'desain meminimalkan tampias air hujan': 'Design Minimizes Rain Water Splash',
  'dirancang untuk memperoleh sistem sirkulasi udara yang baik': 'Engineered for Optimal Natural Airflow Circulation',
  'bahan yang berkualitas': 'High-Grade Certified Raw Material',
  'ringan dan praktis': 'Lightweight & Practical Handling',
  'tanpa pengecetan ulang': 'Maintenance-Free Without Repainting',
  'kaku & rigid': 'Rigid & Sag-Free Structural Profile',
  'tahan api & anti rayap': 'Fire Retardant & Termite Proof',
  'jalur kabel & rusuk knurling': 'Pre-Punched Cable Pass & Knurled Ribs',
  'rangka bantalan horizontal dudukan metal stud': 'Horizontal Track Base for Metal Stud Wall Framing',
  'sekrup khusus papan partisi kepala bugle tajam': 'Sharp Bugle-Head Partition Board Fastener Screws',
  'angkur pengikat track u runner ke lantai & balok beton': 'Track Anchor Fasteners to Concrete Floor & Beams',
  'estetika': 'Modern Architectural Aesthetics',
  'sirkulasi udara': 'Natural Air Circulation',
  'pengaturan cahaya': 'Natural Daylighting Control',
  'efisiensi energi': 'Building Energy Efficiency',
  'penghalang visual': 'Visual Privacy Screening Barrier',
  'tersedia varian warna': 'Diverse Color Coating Variants',
  'dapat diaplikasikan untuk berbagai kebutuhan konstruksi dan dekoratif': 'Versatile for Structural & Architectural Applications',
  'dimensi dan ketebalan yang sesuai': 'Standardized Accurate Dimensions & Thickness',
  'sudut siku pipa': 'True 90° Square Corner Profile',
  'dilapisi oleh zinc': 'Corrosion-Resistant Zinc Galvanized Coating',
  'detail produk struktural / pipa galvanis - kencana ahlinya baja ringan': 'KENCANA Galvanized Pipe Structural Specification',
  'tidak mengalami pelubangan sekrup luar (boltless)': '100% Piercing-Free Concealed Fixing (Boltless)',
  'sistem penjepitan fixing strap baja high tensile': 'High-Tensile Steel Fixing Strap Clamping System',
  'kapasitas aliran air hujan tinggi': 'High Rainwater Discharge Capacity',
  'self drilling screw / sekrup tek': 'Self-Drilling Screw / TEK Screw Fastener',
  'kekuatan leleh minimum 550 mpa (g550)': 'Minimum Yield Strength 550 MPa (G550)',
  'rusuk pengaku tambahan tahan puntir': 'Torsion-Resistant Reinforcing Stiffener Ribs',
  'cap timbul logo & sni di setiap batang': 'Embossed Logo & Official SNI Stamp on Every Member',
  'self drilling screw #10 x 19 & #12 x 20': 'Self-Drilling Screws #10x19 & #12x20 mm',
  'angkur pengikat ring balok beton': 'Concrete Ring Beam Anchor Bolts',
  'tahan air & kelembapan kamar mandi': 'Water & Bathroom Humidity Proof',
  'bebas risiko serangan hama kayu': 'Zero Risk of Wood Boring Insect Damage',
  'sentuhan alami mirip kayu solid': 'Natural Solid Wood Grain Texture',
  'kunci pintu komputer anti karat': 'Anti-Rust Computer Key Lockset Mechanism',
  'beban hingga 60 kg per daun': 'Heavy-Duty Door Capacity up to 60 kg',
  'memantulkan 97% radiasi termal': 'Reflects up to 97% Solar Radiant Heat',
  'memutus rambatan panas konduksi': 'Breaks Conductive Heat Transfer Path',
  'bebas debu serat kaca (fiberglass-free)': 'Safe & Fiberglass Wool Dust Free',
  'lakban perekat sambungan tahan panas': 'Thermal Resistant Seam Foil Tape',
  'klem penyangga baja zinium': 'Zinium Steel Support Clamps',
  'kualitas mutu teruji laboratorium': 'Laboratory-Tested Proven Quality',
  'distribusi cepat ke seluruh indonesia': 'Nationwide Reliable Distribution Network',
  'investasi jangka panjang yang menguntungkan': 'High-Return Long-Term Building Investment',
  'komponen kompatibel kencana': 'Fully Integrated KENCANA Component Compatibility',
  'sub produk roofing & walling / aksesoris - kencana ahlinya baja ringan': 'KENCANA Roofing & Walling Accessories Catalog',
  'sub produk roofing & walling / atap - kencana ahlinya baja ringan': 'KENCANA Roofing Profiles Catalog',
  'sub produk roofing & walling / genteng - kencana ahlinya baja ringan': 'KENCANA Metal Roof Tiles Catalog',
  'produk roofing & walling - kencana ahlinya baja ringan': 'KENCANA Roofing & Walling Products',
  'produk struktural - kencana ahlinya baja ringan': 'KENCANA Structural Steel Framing Products',
  'harga yang terjangkau': 'Competitive & Affordable Project Pricing',
  'bantalan tiang sempurna': 'Perfect Structural Stud Seat Alignment',
  'rangka tiang vertikal dinding partisi dengan jalur kabel': 'Vertical Partition Studs with Pre-Punched Cable Pass',
  'sekrup pengikat sambungan stud ke runner': 'Stud-to-Runner Framing Connection Screws',
  'siku l presisi 90°': 'Precision 90° L-Angle Profile',
  'tahan korosi & lembab': 'Corrosion & Moisture Resistant',
  'pertemuan dinding rapi': 'Clean & Level Wall-to-Ceiling Juncture',
  'rangka batang utama & pembagi plafon': 'Primary & Secondary Ceiling Grid Framework',
  'pengencang siku ke dinding bata / plesteran': 'Perimeter Angle Fasteners to Masonry Walls',
  'tegangan leleh karakteristik tinggi': 'High Characteristic Yield Strength U-50',
  'spasi anyaman presisi 150×150 mm': 'Precision 150x150 mm Welded Mesh Spacing',
  'hemat waktu kerja hingga 50%': 'Reduces Rebar Labor Time by up to 50%',
  'pengatur selimut beton tulangan': 'Reinforcement Rebar Concrete Cover Spacers',
  'kawat pengikat overlap jaring': 'Mesh Overlap Tie Wire',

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
  'tampungan area atap efisien ecoclip': 'Efficient Ecoclip Roof Drainage Area',
  'sambungan rapat antibocor': 'Watertight Leak-Proof Seam',
  'sambungan rapat antibocor ecoclip': 'Watertight Leak-Proof Ecoclip Seam',
  'pengikat kuat dan ketahanan tinggi': 'Heavy Duty Fastening & High Strength',
  'pengikat kuat dan ketahanan tinggi ecoclip': 'Heavy-Duty Fastening & High Strength Ecoclip',
  'tidak mengalami pelubangan( boltless )': 'Concealed Boltless Fixing Without Piercing',
  'tidak mengalami pelubangan ( boltless )': 'Concealed Boltless Fixing Without Piercing',
  'profil pengunci': 'Precision Locking Profile',
  'mengurangi biaya perawatan atap': 'Lower Roof Lifetime Maintenance Costs',
  'klip pengunci tersembunyi': 'Concealed Snap Clip',
  'sekrup pengikat gording': 'Purlin Fastener Screw',
  'baut kepala pipih rata': 'Low-Profile Wafer Head Bolt',
  'ecosnap': 'Ecosnap',
  'ecosnap 445': 'Ecosnap',
  'ideal untuk bangunan bentang lebar & landai': 'Ideal for Wide-Span & Low-Pitch Structures',
  'proteksi anti bocor sambungan samping': 'Anti-Leak Lateral Overlap Protection',
  'solusi serbaguna atap & dinding cladding': 'Versatile Roofing & Wall Cladding Solution',
  'ukuran sesuai permintaan': 'Custom Dimensions Upon Request',
  'daya tampung air lebih besar': 'Higher Rainwater Drainage Capacity',
  'thermal & acoustic shield': 'Thermal & Acoustic Shield',
  'kr 10760': 'KR10 760',
  'kr10 760': 'KR10 760',
  'cakupan efektif ekstra lebar 930 mm': 'Extra-Wide 930 mm Effective Coverage',
  'sambungan overlap rapat & kedap air': 'Tight Watertight Overlap Seam',
  'daya alir optimal bebas genangan': 'Optimal Water Flow Without Puddles',
  'kr 12930': 'KR12 930',
  'kr12 930': 'KR12 930',
  'kr 9680': 'KR9 680',
  'kr9 680': 'KR9 680',
  'arsitektur lengkung elegan & presisi': 'Elegant & Precision Curved Architecture',
  'atap lengkung flora': 'Flora Curved Roof',
  'atap lengkung flora 750': 'Flora Curved Roof 750',
  'lengkung flora': 'Flora Curved Roof',
  'lengkung flora 750': 'Flora Curved Roof 750',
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
  'kr 3760': 'KR3 760',
  'kr3 760': 'KR3 760',
  'kr 5750': 'KR5 750',
  'kr5 750': 'KR5 750',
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
  'nok standar (segitiga)': 'Standard Triangular Ridge Cap',
  'nok standar segitiga': 'Standard Triangular Ridge Cap',
  'nok standar': 'Standard Triangular Ridge Cap',
  'nok standart': 'Standard Triangular Ridge Cap',
  'dirancang khusus menutup puncak atap genteng metal': 'Custom Designed for Metal Tile Peak Sealing',
  'perlindungan total dari tempias air hujan & debu': 'Total Protection Against Driving Rain & Dust',
  'harmoni sempurna dengan genteng metal kencana': 'Perfect Harmony with Kencana Metal Tiles',
  'genteng metal ringan 1/10 genteng beton': 'Ultra-Light Metal Tile (1/10 Concrete Tile Weight)',
  'genteng metal taburan pasir batu alam': 'Natural Stone-Coated Metal Tile',
  'nok genteng': 'Metal Tile Ridge Cap',
  'geometri trapesium tegas menambah kekakuan struktur nok': 'Trapezoidal Geometry Boosts Structural Ridge Rigidity',
  'perlindungan maksimal dari air hujan & debu lingkungan': 'Maximum Protection Against Rain & Environmental Dust',
  'kekuatan struktural puncak bebas karat': 'Rust-Free Peak Structural Strength',
  'nok spc': 'SPC Ridge Cap',
  'nok spc (special profile cap)': 'SPC Ridge Cap (Special Profile Cap)',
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
  'genteng cakra 1 susun (1x4 daun)': 'Cakra Metal Tile 1-Tier (1x4 Leaves)',
  'genteng cakra 2 susun (2x4 daun)': 'Cakra Metal Tile 2-Tier (2x4 Leaves)',
  'bobot ekstra ringan, solusi wilayah gempa & lahan gambut': 'Ultra-Lightweight: Safest Solution for Seismic & Peatland Areas',
  'desain klasik dengan presisi interlocking kedap air': 'Classic Aesthetics with Precision Watertight Interlocking',
  'estetika tradisional elegan & perlindungan tahan karat': 'Elegant Traditional Aesthetics with Anti-Rust Protection',
  'genteng klasik': 'Classic Metal Tile',
  'genteng klasik 1 susun (1x4 daun)': 'Classic Metal Tile 1-Tier (1x4 Leaves)',
  'genteng klasik 2 susun (2x4 daun)': 'Classic Metal Tile 2-Tier (2x4 Leaves)',
  'finishing pasir batu alam peredam suara & penahan panas': 'Natural Stone Finish: Sound Damping & Heat Barrier',
  'profil cekungan besar dengan sambungan kedap air': 'Deep Valley Profile with Watertight Interlock Seams',
  'bentuk gelombang kokoh tahan beban & anti karat': 'Heavy-Duty Wave Ribs: High Load Capacity & Anti-Rust',
  'genteng rocky': 'Rocky Metal Tile',
  'genteng rocky 1 susun (1x4 daun)': 'Rocky Metal Tile 1-Tier (1x4 Leaves)',
  'genteng rocky 2 susun (2x4 daun)': 'Rocky Metal Tile 2-Tier (2x4 Leaves)',
  'cekungan ekstra besar, aliran air maksimal & cepat': 'Extra-Large Valleys: Fast & Maximum Water Runoff',
  'sambungan overlap rapat anti-bocor & anti-badai': 'Watertight Overlap Seam: Storm & Leak Proof',
  'profil gelombang mantap & baja ringan zinium prima': 'Robust Wave Profile & Premium Zinium Steel',
  'genteng tora - tora': 'Tora-Tora Metal Tile',
  'genteng tora-tora': 'Tora-Tora Metal Tile',
  'genteng tora-tora 1 susun (1x4 daun)': 'Tora-Tora Metal Tile 1-Tier (1x4 Leaves)',
  'genteng tora-tora 2 susun (2x4 daun)': 'Tora-Tora Metal Tile 2-Tier (2x4 Leaves)',
  'genteng tora - tora 1 susun (1x4 daun)': 'Tora-Tora Metal Tile 1-Tier (1x4 Leaves)',
  'genteng tora - tora 2 susun (2x4 daun)': 'Tora-Tora Metal Tile 2-Tier (2x4 Leaves)',
  'solusi penutup puncak sempurna untuk atap melengkung': 'Perfect Peak Enclosure Solution for Curved Roofs',
  'melindungi celah kubah dari air hujan & debu ekstrem': 'Protects Dome Gaps from Extreme Rain & Dust',
  'aplikasi puncak kubah rapi & bebas karat': 'Neat & Rust-Free Dome Peak Application',
  'model atap busur tanpa sambungan': 'Seamless Arched Roof Model',
  'nok atap lengkung': 'Curved Roof Ridge Cap',
  'nok lengkung': 'Curved Roof Ridge Cap',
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
  'hemat biaya jangka panjang karena minim perawatan.': 'Long-term cost savings due to minimal maintenance.',
  'hemat biaya jangka panjang karena minim perawatan': 'Long-term cost savings due to minimal maintenance.',
  'memudahkan pemasangan plastik uv atau paranet.': 'Facilitates easy installation of UV plastic or shading net.',
  'memudahkan pemasangan plastik uv atau paranet': 'Facilitates easy installation of UV plastic or shading net.',
  'dirancang untuk iklim tropis indonesia.': 'Engineered for Indonesia’s tropical climate.',
  'dirancang untuk iklim tropis indonesia': 'Engineered for Indonesia’s tropical climate.',
  'menjaga plastik tetap terkunci pada rangka.': 'Keeps UV plastic securely locked to the frame.',
  'menjaga plastik tetap terkunci pada rangka': 'Keeps UV plastic securely locked to the frame.',
  'genteng beton: ± 60 – 75 kg/m²\ngenteng rocky kencana: ± 10–15 kg/m²': 'Concrete Tile: ± 60 – 75 kg/m²\nKENCANA Rocky Tile: ± 10–15 kg/m²',
  'genteng beton: ± 60 – 75 kg/m²\ngenteng klasik kencana: ± 10–15 kg/m²': 'Concrete Tile: ± 60 – 75 kg/m²\nKENCANA Classic Tile: ± 10–15 kg/m²',
  'genteng beton: ± 60 – 75 kg/m²\ngenteng cakra kencana: ± 10–15 kg/m²': 'Concrete Tile: ± 60 – 75 kg/m²\nKENCANA Cakra Tile: ± 10–15 kg/m²',
  'genteng beton: ± 60 – 75 kg/m²\ngenteng tora kencana: ± 10–15 kg/m²': 'Concrete Tile: ± 60 – 75 kg/m²\nKENCANA Tora Tile: ± 10–15 kg/m²',
  'genteng beton: ± 60 -75 kg/m²\ngenteng rocky kencana: ± 10–15 kg/m²': 'Concrete Tile: ± 60 – 75 kg/m²\nKENCANA Rocky Tile: ± 10–15 kg/m²',
  'genteng beton: ± 60 -75 kg/m²\ngenteng klasik kencana: ± 10–15 kg/m²': 'Concrete Tile: ± 60 – 75 kg/m²\nKENCANA Classic Tile: ± 10–15 kg/m²',
  'genteng beton: ± 60 -75 kg/m²\ngenteng cakra kencana: ± 10–15 kg/m²': 'Concrete Tile: ± 60 – 75 kg/m²\nKENCANA Cakra Tile: ± 10–15 kg/m²',
  'genteng beton: ± 60 -75 kg/m²\ngenteng tora kencana: ± 10–15 kg/m²': 'Concrete Tile: ± 60 – 75 kg/m²\nKENCANA Tora Tile: ± 10–15 kg/m²',
  'membantu menjaga pintu tetap kokoh meski berada di lingkungan lembap.': 'Helps keep the door sturdy even in humid environments.',
  'membantu menjaga pintu tetap kokoh meski berada di lingkungan lembap': 'Helps keep the door sturdy even in humid environments.',
  'terbuat dari baja ringan mutu tinggi (bjlas g550).': 'Made from high-grade lightweight steel (BjLAS G550).',
  'terbuat dari baja ringan mutu tinggi (bjlas g550)': 'Made from high-grade lightweight steel (BjLAS G550).',
  'dimensi dapat disesuaikan dengan kebutuhan bukaan ruangan.': 'Dimensions can be customized according to room opening requirements.',
  'dimensi dapat disesuaikan dengan kebutuhan bukaan ruangan': 'Dimensions can be customized according to room opening requirements.',
  'profil yang presisi mendukung pemasangan lebih cepat dan efisien.': 'Precision profile supports faster and more efficient installation.',
  'profil yang presisi mendukung pemasangan lebih cepat dan efisien': 'Precision profile supports faster and more efficient installation.',
  'desain bilah membantu mengurangi masuknya air hujan.': 'Blade design helps minimize rainwater entry.',
  'desain bilah membantu mengurangi masuknya air hujan': 'Blade design helps minimize rainwater entry.',
  'dengan lapisan aluminium-zinc': 'With Aluminium-Zinc Coating',
  'dengan lapisan aluminium-zinc.': 'With Aluminium-Zinc Coating.',
  'dimensi dapat disesuaikan dengan kebutuhan bukaan bangunan.': 'Dimensions can be customized according to building opening requirements.',
  'dimensi dapat disesuaikan dengan kebutuhan bukaan bangunan': 'Dimensions can be customized according to building opening requirements.',
  'terbuat dari bahan galvalum.': 'Made from galvalume material.',
  'terbuat dari bahan galvalum': 'Made from galvalume material.',
  'material baja ringan berkualitas tinggi, usia penggunaan lebih tahan lama.': 'High-quality lightweight steel material, providing a longer service life.',
  'material baja ringan berkualitas tinggi, usia penggunaan lebih tahan lama': 'High-quality lightweight steel material, providing a longer service life.',
  'mengurangi biaya dan waktu yang dibutuhkan untuk pemeliharaan rutin.': 'Reduces the cost and time required for routine maintenance.',
  'mengurangi biaya dan waktu yang dibutuhkan untuk pemeliharaan rutin': 'Reduces the cost and time required for routine maintenance.',
  'bentuk panel memudahkan pada saat pemasangan.': 'Panel shape facilitates quick and easy installation.',
  'bentuk panel memudahkan pada saat pemasangan': 'Panel shape facilitates quick and easy installation.',
  'lapisan zinc-aluminium memberikan proteksi maksimal dari karat': 'Zinc-Aluminium coating provides maximum rust protection',
  'material baja ringan non-combustible tidak merambatkan api dan 100% kebal serangan rayap, menjamin keamanan jangka panjang gedung bertingkat dan residensial.': 'Non-combustible lightweight steel does not propagate flame and is 100% termite-proof, ensuring long-term multi-story and residential safety.',
  'bobot ringan mengurangi beban mati struktur bangunan secara signifikan, mempermudah mobilisasi vertikal di lokasi proyek, serta mempercepat durasi konstruksi.': 'Lightweight composition significantly reduces building dead weight, simplifies on-site vertical handling, and accelerates construction schedules.',
  'dilengkapi punch hole utilitas terintegrasi untuk instalasi jalur kabel listrik dan pipa air tanpa perlu melubangi profil manual di lapangan. rusuk knurling mencegah sekrup meleset.': 'Equipped with integrated utility punch holes for electrical conduit and plumbing lines without manual field drilling. Knurled ribs prevent screw skidding.',
  'para-para dapat memberikan sentuhan estetika yang menarik dan alami pada bangunan atau ruangan.': 'Para-para brings an attractive and natural architectural accent to buildings and interior spaces.',
  'para-para dapat membantu menjaga sirkulasi udara yang baik, sehingga ruangan terasa lebih nyaman dan sehat.': 'Para-para promotes healthy natural air circulation, creating a more comfortable indoor environment.',
  'para-para dapat mengatur jumlah cahaya yang masuk ke dalam ruangan, sehingga ruangan tidak terlalu panas.': 'Para-para controls daylight penetration into spaces, preventing solar overheating.',
  'para-para dapat membantu mengurangi tagihan energi karena dapat mengurangi intensitas pemanasan dan pendinginan.': 'Para-para helps lower energy bills by reducing mechanical heating and cooling requirements.',

  'sistem interlocking antar sambungan lembaran saling mengunci rapat, mencegah kebocoran air semen (bleeding) dan menghasilkan permukaan bawah plat dak lantai beton yang rapi, mulus, dan kokoh.': 'Precision interlocking laps lock tightly together, preventing cement slurry leakage and yielding a neat, smooth, and robust slab soffit.',
  'profil geometri presisi memastikan penguncian antar lembaran tanpa celah sehingga adukan beton tidak merembes ke bawah.': 'Precision geometric profiles ensure seamless interlocking between sheets, preventing wet concrete from seeping through.',
  'bentuk lembah gelombang ecodeck dirancang khusus untuk mengurangi volume semen cor yang terbuang tanpa mengurangi kekuatan kapasitas beban lantai. pemasangan langsung di atas balok meniadakan kebutuhan tiang bekisting kayu yang banyak.': 'Ecodeck valley geometry is engineered to reduce wasted concrete volume without compromising structural load capacity. Laying directly on beams eliminates dense timber propping.',
  'memudahkan dalam penyambungan': 'Facilitates fast, accurate joining between modular sections.',
  'memudahkan dalam proses pemasangan': 'Simplifies and streamlines on-site installation processes.',
  'plastik uv tidak berlubang/rusak apabila menggunakan spring clip-penjepit plastik uv': 'UV plastic film remains untorn and undamaged when secured with Spring Clip fasteners.',
  'lebih praktis dipasang dan awet jangka panjang': 'More practical to install and offers long-lasting durability.',
  'menutup rapat celah ujung gelombang floordeck pada perbatasan balok, mencegah cairan semen beton basah merembes atau tumpah ke lantai bawah.': 'Tightly caps floordeck corrugation ends at boundary beams, preventing wet concrete slurry from spilling to lower levels.',
  'memberikan batas tepi cor beton yang rata, lurus, dan padat sempurna tanpa perlu pembongkaran bekisting papan kayu tepi yang rumit.': 'Provides a straight, solid, and level edge boundary without the need for complex wooden edge formwork stripping.',
  'dibuat dari baja lapis seng-aluminium mutu tinggi yang tahan korosi dan memiliki kekakuan prima menahan tekanan beton basah.': 'Crafted from high-grade corrosion-resistant zinc-aluminium steel with excellent rigidity to withstand wet concrete pressure.',
  'panjang pesanan untuk furing bisa custom (sesuai kebutuhan dilapangan)': 'Custom length orders available for furing to match on-site specifications.',
  'furing plafon metal dapat mengurangi biaya dan waktu pembangunan.': 'Metal ceiling furing reduces construction time and project costs significantly.',
  'furing plafon metal dapat dibongkar pasang dengan sistem knock down.': 'Metal ceiling furing can be disassembled and reassembled using knock-down design.',
  'furing plafon metal memiliki sistem pemasangan yang sederhana dan efisien.': 'Metal ceiling furing features a simple, highly efficient installation grid.',
  'furing plafon metal memiliki kekuatan dan kekakuan yang dibutuhkan untuk menopang beban berat.': 'Metal ceiling furing delivers the strength and stiffness required for heavy ceiling loads.',
  'furing plafon metal tidak rentan terhadap serangan rayap.': 'Metal ceiling furing is 100% immune to termite and insect damage.',
  'furing plafon metal terbuat dari galvalume metal yang tahan terhadap korosi dan karat.': 'Metal ceiling furing is made from galvalume steel, resistant to rust and corrosion.',
  'sistem furing dikunci dengan hanger plafon dan batang t-rod berulir, mempermudah leveling kerataan bidang plafon gantung secara akurat.': 'Furing channels are locked with modular hangers and threaded T-Rods for fast, millimeter-accurate ceiling leveling.',
  'dibuat dari baja mutu tinggi g550 yang ringan namun memiliki ketahanan lendut luar biasa, tidak rapuh dan tahan beban gantung plafon.': 'Formed from lightweight high-tensile G550 steel offering exceptional flexural rigidity and high load-bearing capacity.',
  'lapisan pelindung zinium menjamin rangka bebas karat dan 100% bebas dari risiko keropos akibat serangan rayap tanah seumur bangunan.': 'Zinium protective coating guarantees rust-free performance and 100% lifetime immunity from subterranean termites.',
  'memudahkan dalam penyambungan plastik uv': 'Simplifies seamless joining and tensioning of greenhouse UV films.',
  'berbentuk profil kotak yang mudah disambung dan disekrup sehingga mempercepat waktu instalasi plafon ruangan.': 'Square profile shape enables easy joining and fastening, speeding up room ceiling installation time.',
  'pemasangan lebih cepat dengan kebutuhan aksesoris yang minimal, menekan biaya operasional proyek secara signifikan.': 'Faster installation with minimal hardware requirements significantly cuts operational project costs.',
  'panjang standar 4 meter yang fleksibel disesuaikan dengan bentang modul ruangan tanpa banyak buangan sisa potongan.': 'Standard 4-meter length fits room modular spans flexibly with minimal scrap cut-off waste.',
  'terbuat dari bahan baja lapis zinium mutu tinggi yang tahan deformasi, tidak melengkung, dan awet puluhan tahun.': 'Formed from high-grade Zinium steel that resists deformation, warping, and lasts for decades.',
  'struktur rangka kokoh dan stabil, bebas dari kekhawatiran plafon retak rambut atau melendut seiring berjalannya waktu.': 'Sturdy, stable framework eliminates concerns of hairline ceiling cracks or long-term sagging.',
  'lapisan paduan zinc-aluminium memberikan proteksi korosi permanen tanpa perlu dilapisi cat anti-karat dasar.': 'Zinc-Aluminium alloy coating provides permanent corrosion protection without requiring primer paint.',
  'material anorganik 100% tidak diserang rayap dan tahan kelembaban sehingga plafon bebas jamur dan pembusukan.': '100% inorganic material is termite-proof and moisture-resistant, preventing mold and rot.',
  'kandungan 55% aluminium memberikan perlindungan karat superior di iklim tropis indonesia yang lembab.': '55% Aluminium content provides superior rust defense in humid tropical climates.',
  'dilengkapi motif emboss rusuk gelombang longitudinal paten kencana yang meningkatkan daya dukung beban lentur plafon hingga 30% dibanding hollow polos.': 'Patented longitudinal embossed rib pattern increases flexural load capacity by up to 30% compared to plain hollow tubes.',
  'lapisan zinium galvalum melindungi baja dari karat akibat kelembaban atap dan semen bocor, serta 100% kebal dari serangan rayap seumur bangunan.': 'Zinium galvalume coating protects steel from ceiling moisture and water ingress, with 100% lifetime termite immunity.',
  'diproduksi dengan mesin cold-forming berakurasi tinggi menghasilkan profil kotak siku 90° yang lurus sempurna, menjamin bidang plafon tidak bergelombang.': 'Formed by high-precision cold-roll machines producing true 90° square angles, ensuring flat, wave-free ceiling planes.',
  'motif sirip timbul di sepanjang rusuk gelombang kf 620 memberikan daya gigit mekanis kuat antara plat baja dan beton padat, mencegah slip dan lendutan getaran.': 'Embossed ribs along KF-620 corrugations provide strong mechanical interlock with concrete, preventing slip and vibration.',
  'desain profil gelombang yang presisi mereduksi kubikasi semen cor tanpa mengurangi kapasitas daya dukung beban pelat lantai.': 'Precision corrugation geometry reduces wet concrete volume without compromising structural load capacity.',
  'sistem kuncian overlap antar lembaran kf 620 saling mengunci rapat dan presisi, berfungsi ganda sebagai bekisting permanen sekaligus tulangan positif yang menghemat perancah proyek.': 'KF-620 precision overlap interlock acts as permanent formwork and positive rebar, saving project scaffolding.',
  'berbentuk panel yang mudah untuk pemasangan': 'Supplied in modular panel form for effortless handling and rapid assembly.',
  'pemasangan lebih cepat karena minim aksesoris': 'Faster installation due to minimal accessory requirements.',
  'custom sesuai dimensi bukaan bangunan': 'Customized to match exact building architectural opening dimensions.',
  'meningkatkan nilai tampilan fasad eksterior dan interior': 'Enhances exterior facade and interior architectural visual appeal.',
  'bilah kisi bersudut presisi menahan cipratan hujan masuk': 'Precision-angled louver blades effectively block incoming rain splashes.',
  'mendukung sirkulasi udara alami dan pencahayaan optimal': 'Promotes natural airflow circulation and optimal daylight illumination.',
  'lapisan warna pabrik tahan lama dan tidak mudah terkelupas': 'Durable factory color-coating resistant to fading and peeling.',
  'memakai bahan yang berkualitas anti korosi': 'Fabricated using premium corrosion-resistant certified steel materials.',
  'dibuat dari baja ringan zinium g550 bersertifikat sni': 'Manufactured from official SNI-certified Zinium G550 high-tensile steel.',
  'bobot ringan mempermudah pemasangan partisi': 'Lightweight properties make drywall partition framing fast and effortless.',
  'material baja tahan rambatan api non-combustible': 'Non-combustible steel material resists flame spread for superior fire safety.',
  'finishing lapisan galvalum tidak perlu dicat ulang': 'Galvalume alloy finish requires no on-site repainting or maintenance.',
  'sistem interlocking presisi mempercepat pengerjaan dinding partisi': 'Precision interlocking system accelerates partition wall construction.',
  'profil berpenampang kaku menjaga dinding partisi tetap tegak lurus': 'Rigid section profile keeps partition walls perfectly plumb and true.',
  'tahan serangan hama rayap seumur hidup': 'Permanent lifetime resistance against termite and pest damage.',
  'lapisan zinc-': 'Protective Zinc coating provides active galvanic defense against corrosion.',
  'para-para juga anti rayap karena terbuat dari bahan galvalume': 'Para-Para lattice is 100% termite-proof thanks to durable galvalume steel.',
  'para-para dapat berfungsi sebagai penghalang visual tanpa sepenuhnya menghalangi pencahayaan alami.': 'Para-Para serves as a privacy barrier without completely blocking natural daylight.',
  'para-para juga bisa diproduksi dengan varian warna': 'Para-Para can be fabricated in diverse pre-painted architectural colors.',
  'perlindungan maksimal dari lapisan zinc berkualitas tinggi': 'Maximum protection through high-grade galvanized zinc coating.',
  'fleksibel untuk berbagai rangka konstruksi maupun aplikasi interior/eksterior dekoratif': 'Versatile for structural frameworks as well as interior and exterior decorative uses.',
  'presisi ukuran dan ketebalan sesuai standar industri #tidaktiputipu': 'Accurate dimensions and uniform thickness meeting strict industrial standards.',
  'memiliki dimensi radius sudut 1mm sehingga pipa benar-benar siku.': 'Features a 1mm tight corner radius for perfectly sharp, true square profiles.',
  'hasil pengelasan sambungan ditutup dengan lapisan zinc yang setara sehingga memberikan perlindungan yang sama di semua sisi': 'Welded seam is protected with matching zinc coating, providing uniform defense on all sides.',
  'pipa hollow galvanis kencana. pipa baja kotak dan persegi panjang berstandar sni 07-2053-2006 berlapis zinc z12 tahan korosi untuk konstruksi kanopi, pagar minimalis, dan dekoratif.': 'KENCANA Galvanized Hollow Pipes. SNI 07-2053-2006 certified square and rectangular steel tubes with Z12 zinc coating for canopies, fences, and decorative structures.',
  'lembaran atap dipasang tanpa pelubangan sekrup terbuka, mengeliminasi risiko kebocoran dan memberikan tampilan permukaan atap yang bersih, mulus, dan mewah.': 'Roof sheets are installed without through-fasteners, eliminating leaks and delivering a clean, sleek, luxury finish.',
  'klip pengunci concealed fixing menahan lembaran atap secara menyeluruh dan seragam, teruji kokoh menghadapi gaya hisap angin kencang.': 'Concealed fixing clips hold roof sheets uniformly, rigorously tested against intense wind uplift suction.',
  'ketinggian rusuk 37 mm mengalirkan debit air hujan deras secara cepat dan lancar tanpa resiko luapan, ideal untuk bangunan berbentang panjang.': '37 mm rib height discharges heavy rainfall rapidly without overflow risks, ideal for long-span buildings.',
  'material baja struktural mutu tinggi memberikan rasio kekuatan terhadap bobot yang optimal, menghemat beban fondasi bangunan.': 'High-strength structural steel provides an optimal strength-to-weight ratio, reducing foundation dead loads.',
  'profil lekukan di sepanjang badan web kanal c meningkatkan ketahanan momen inersia terhadap tekuk lokal.': 'Rib stiffeners along C-channel web faces boost moment of inertia against local buckling.',
  'jaminan keaslian dan kepastian spesifikasi material dengan sertifikasi sni 8399:2017 terpasang di ribuan proyek.': 'Guaranteed authenticity and exact specifications with SNI 8399:2017 certification proven in thousands of projects.',
  'tidak memuai, melengkung, atau rusak meski terkena cipratan air setiap hari secara konstan.': 'Will not swell, warp, or deteriorate despite daily splashing in wet environments.',
  'material sintetis berteknologi tinggi memastikan investasi pintu anda terlindungi selamanya.': 'High-tech composite material ensures your door investment is protected permanently.',
  'finishing emboss serat kayu bertekstur memberikan nuansa hangat dan mewah di setiap ruangan.': 'Textured wood grain embossed finish brings warm, luxurious aesthetics to any room.',
  'lapisan foil murni menahan panas matahari langsung dari atap tanpa menyerapnya ke bawah.': 'Pure reflective foil rejects direct solar heat from the roof without absorbing it downward.',
  'kantong udara tertutup memerangkap energi panas sehingga suhu di bawah atap tetap stabil dingin.': 'Sealed air pockets trap thermal energy, keeping spaces beneath the roof stably cool.',
  'aman dihirup, tidak menyebabkan gatal pada kulit, dan ramah lingkungan.': 'Safe to breathe, non-itchy to skin, completely non-toxic and eco-friendly.',
  'setiap produk melewati uji mutu ketat demi menjamin keamanan struktur bangunan anda.': 'Every product undergoes rigorous laboratory testing to guarantee structural safety.',
  'didukung puluhan pabrik dan cabang resmi untuk memastikan suplai material lancar tepat waktu.': 'Backed by dozens of factories and official branches ensuring seamless, on-time material delivery.',
  'ketahanan tinggi terhadap cuaca tropis meminimalkan biaya perbaikan dan perawatan gedung.': 'High resilience to tropical weather minimizes building maintenance and repair expenditures.',
  'koleksi aksesoris atap dan dinding baja ringan kencana. ragam pilihan nok penutup bubungan (nok cropping, nok genteng, nok bulat, nok standar segitiga, nok lengkung, nok spc) serta turbin ventilator ramah lingkungan.': 'KENCANA roofing and walling accessories collection. Ridge caps (Cropping, Metal Tile, Round, Triangle, Curved, SPC) and eco-friendly Turbine Ventilators.',
  'koleksi profil atap baja ringan berstandar sni (zinium) dari kencana. pilihan sistem klip tanpa baut (ecoclip, ecosnap, trimlock), profil gelombang (kr3, kr5, kr9, kr10, kr12, ecospan, ecotrim, econine, gelombang bulat), atap lengkung, serta inovasi upvc & airclad.': 'KENCANA SNI Zinium lightweight steel roofing catalog. Concealed boltless systems (Ecoclip, Ecosnap, Trimlock), corrugated profiles (KR3, KR5, KR9, KR10, KR12, Ecospan, Ecotrim, Econine, Round Wave), curved roofs, plus uPVC & Airclad.',
  'koleksi genteng metal berstandar sni (zinium) dari kencana. pilihan genteng metal berpasir alami peredam bising (genteng cakra, genteng rocky, genteng tora-tora) dan genteng metal klasik (genteng klasik).': 'KENCANA SNI Zinium metal roof tiles. Natural stone-chip coated noise-dampening tiles (Cakra, Rocky, Tora-Tora) and smooth classic tiles (Klasik).',
  'solusi penutup atap, genteng metal, dan aksesoris dinding berkualitas tinggi dari kencana. kuat, tahan karat, anti bocor, dan dirancang untuk iklim tropis indonesia.': 'High-quality roofing, metal tiles, and wall accessories from KENCANA. Strong, rust-resistant, leak-proof, and designed for tropical climates.',
  'koleksi produk baja struktural berstandar sni dari kencana. rangka atap baja ringan truss, rangka baja berat, rangka partisi metal stud, rangka hollow plafon, struktural floor decking, dan pipa galvanis.': 'KENCANA official SNI structural steel products. Lightweight roof trusses, heavy structural steel, metal stud partitions, ceiling hollow grids, composite floor decks, and galvanized pipes.',
  'ekonomis dan efisien untuk investasi bangunan jangka panjang': 'Economical and efficient for long-term sustainable building investments.',
  'bahan yang ringan memudahkan pemasangan dan tidak membebani struktur lisplang': 'Lightweight composition facilitates easy assembly without burdening fascia structures.',
  'material baja ringan non-combustible tidak menyebarkan kobaran api dan 100% bebas dari risiko rayap serta keropos, memberikan keamanan struktural sekat ruangan seumur hidup.': 'Non-combustible lightweight steel does not propagate flame and is 100% termite-proof, ensuring lifetime partition safety.',
  'profil berbobot enteng dengan akurasi tekukan milimeter memudahkan pemotongan serta perakitan lurus pada garis acuan lantai dan langit-langit tanpa defleksi bengkok.': 'Lightweight profiles with millimeter-accurate bends make cutting and straight alignment on floor and ceiling tracks effortless.',
  'flange kanal u dirancang presisi memeluk tiang metal stud kencana dengan pas, menstabilkan posisi vertikal tiang partisi agar dinding sekat kokoh dan tidak bergetar.': 'Precision U-channel flanges snugly clasp Metal Studs, securing vertical partition studs firmly against vibration.',
  'ditekuk dengan mesin roll-forming modern menghasilkan sudut siku 90° konsisten yang menopang rangka keliling plafon secara rata tanpa gelombang.': 'Formed by modern roll-forming machines yielding consistent 90° corners to support ceiling perimeter framing flatly.',
  'lapisan zinium galvalum melindungi baja dari rembesan air dinding dan semen basah, menjaga perimeter plafon bebas bercak karat.': 'Zinium galvalume coating protects steel from masonry seepage and wet mortar, keeping ceiling borders rust-free.',
  'memberikan garis batas perimeter plafon yang lurus dan rata, mempermudah pemasangan lis tepi maupun perapian compound gypsum.': 'Delivers straight, level perimeter boundaries, simplifying edge trim installation and gypsum compound finishing.',
  'proses pengelasan listrik otomatis di setiap titik silang menghasilkan ikatan geser las kuat sesuai standar sni dan jarak antar kawat seragam.': 'Automated electric resistance welding at every intersection yields strong shear welds meeting SNI with uniform spacing.',
  'format lembaran siap pasang langsung digelar di atas floordeck tanpa perlu menganyam dan mengikat kawat bendrat satu per satu secara manual.': 'Ready-to-lay sheet format is placed directly on floordeck without manual tie-wire rebar assembly, saving immense labor.',

  'pemasangan mudah dan mempercepat waktu pengerjaan': 'Easy installation accelerates on-site construction timelines significantly.',
  'karena minim perawatan': 'Low maintenance lifecycle reduces operational costs.',
  'karena sudah dilapisi oleh aluminium-seng 100 gram/m2': 'Pre-coated with 100 g/m² Aluminium-Zinc layer for superior corrosion resistance.',
  'untuk pemasangan baut dan trestang (by request)': 'Factory holes for bolts and sag rods provided upon request.',
  'memudahkan fabrikasi di lapangan sesuai metode konvensional': 'Simplifies site fabrication using standard conventional construction methods.',
  'untuk ukuran c150 dan c120': 'Available for standard C150 and C120 structural sections.',
  'cnp baja hitam kencana diproduksi dengan opsi lubang trekstang bawaan pabrik, meniadakan pekerjaan bor manual di ketinggian yang berisiko dan memakan waktu lama.': 'KENCANA Black Steel CNP is factory pre-punched with sag rod holes, eliminating hazardous and time-consuming drilling at height.',
  'kekakuan penampang dan ketebalan baja mild steel hingga 3.20 mm memastikan keamanan gording atap dalam menahan beban atap industri, angin badai, serta beban instalasi mekanikal.': 'Sectional stiffness and thickness up to 3.20 mm ensure structural purlins reliably support industrial roofing, storm winds, and MEP service loads.',
  'baja profil c cold-formed berkualitas tinggi untuk aplikasi gording atap dan balok dinding pergudangan.': 'High-quality cold-formed C-channel steel for roof purlins and warehouse wall girts.',
  'ciptakan interior rumah minimalis dengan kencana ceiling. lihat selengkapnya tentang produk ini.': 'Create minimalist home interiors with KENCANA Ceiling. Explore full product details.',
  'terinspirasi dari alam, warna-warna ini ciptakan kesegaran pada hunian. lihat selengkapnya tentang proyek ini.': 'Inspired by nature, these colors bring fresh aesthetics to modern living. Explore project reference.',
  'rahasia pintu kamar mandi lebih awet dan kokoh. lihat selengkapnya tentang produk ini.': 'The secret to durable, rot-free bathroom doors. Explore full product details.',
  'plafon lebih hidup dengan para-para kencana. lihat selengkapnya tentang proyek ini.': 'Breathe architectural life into ceilings with KENCANA Para-Para. Explore project reference.',
  'dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah di cor. dapat mencegah adanya getaran atau pergeseran beton': 'Provides exceptional composite grip with cured concrete, effectively preventing dynamic vibration and slab displacement.',
  'menghasilkan beton lebih rapi dan sempurna': 'Delivers an exceptionally neat, uniform underside surface on finished concrete slabs.',
  'mengurangi kubikasi cor beton secara signifikan': 'Significantly reduces wet concrete volume requirements.',
  'mengurangi kebutuhan kayu bekisting dan tiang perancah': 'Minimizes reliance on temporary timber formwork and scaffolding props.',
  'mencegah kebocoran pasta semen saat proses pengecoran': 'Prevents concrete slurry bleeding during the pouring process.',
  'perlindungan maksimal dari lapisan zinc berkualitas': 'Maximum corrosion protection through high-grade galvanized zinc coating.',
  'ecodeck nt dirancang dengan geometri profil gelombang baru yang lebih kaku (rigid), mampu menahan beban adukan semen basah dan aktivitas pekerja saat pengecoran tanpa memerlukan tiang penopang scaffolding kayu yang rapat.': 'Ecodeck NT features an innovative rigid geometry engineered to support wet concrete loads and worker foot traffic without dense timber propping.',
  'motif sirip timbul di sepanjang rusuk gelombang ecodeck memberikan daya lekat (grip) mekanis yang luar biasa kuat antara plat baja dan beton padat, mencegah terjadinya slip atau lendutan akibat getaran dinamis.': 'Embossed ribs along Ecodeck corrugations provide strong mechanical interlock with concrete, preventing horizontal slip or vibration deflection.',
  'mengurangi kubikasi cor beton secara signifikan hingga ±0.0235 m³/m² dibandingkan pelat konvensional, menghemat biaya material semen sekaligus meringankan beban mati struktur balok dan pondasi.': 'Significantly saves concrete volume up to ±0.0235 m³/m² compared to conventional slabs, reducing material costs and dead loads on beams and foundations.',
  'plat baja galvanis berkekuatan tinggi berfungsi ganda sebagai tulangan positif lantai, mengeliminasi pekerjaan bekisting kayu tradisional yang memakan waktu dan menyisakan limbah proyek.': 'High-tensile galvanized steel serves as permanent positive reinforcement, eliminating timber formwork labor and construction debris.',
  'sambungan antar lembaran saling mengunci presisi dengan alur kapiler pengaman, mencegah kebocoran air semen (bleeding) saat pengecoran sehingga menghasilkan soffit lantai yang mulus dan rapi.': 'Precision interlocking side laps with capillary grooves eliminate concrete slurry leakage, yielding a smooth and neat ceiling soffit below.',
  'tanpa memerlukan perancah kayu yang rumit': 'Erected quickly without complex temporary timber falsework scaffolding.',
  'pemasangan furing system kencana menggunakan suspensi klip modular (hanger) yang dirakit langsung pada batang furing, memungkinkan penyesuaian level elevasi plafon secara presisi dalam waktu singkat.': 'KENCANA furing installation utilizes modular clip hangers assembled directly onto channels, enabling rapid, millimeter-precise ceiling leveling.',
  'batang furing dan komponen penggantung diproduksi dari baja lapis aluminium-seng zinium g550 berkekuatan tarik tinggi, tahan terhadap kelembapan tinggi, anti karat, dan tidak melendut seiring waktu.': 'Furing channels and hangers are formed from high-tensile Zinium G550 steel, resilient against moisture, rust, and long-term sagging.',
  'desain rusuk pengaku emboss paten kencana memberikan kekakuan optimal untuk menopang berbagai jenis penutup plafon seperti papan gypsum, kalsiboard, maupun panel pvc tanpa retak sudut.': 'KENCANA patented stiffening rib embossment provides optimal rigidity supporting gypsum, fiber cement, or PVC panels without joint cracking.',
  'sistem furing modular dirancang untuk integrasi cepat dengan aksesoris suspensi standar proyek komersial dan residensial.': 'Modular furing system designed for rapid integration with standard commercial and residential suspension hardware.',
  'didesain khusus dengan sudut lipatan presisi yang menutup rapat rongga gelombang floordeck, mencegah adukan semen basah tumpah mengotori balok baja atau lantai di bawahnya.': 'Specially designed with precision folded angles to cap floordeck ribs tightly, stopping wet slurry from spilling onto beams or lower floors.',
  'dibuat dari baja lapis zinium berkekuatan tinggi g550 yang tahan karat dan memiliki daya dukung beban setara dengan lembaran dek utama, menjamin batas tepi pengecoran tetap kokoh dan lurus.': 'Crafted from high-tensile Zinium G550 steel matching the main decking durability, ensuring cast slab perimeter boundaries stay rigid and straight.',
  'pemasangan cepat menggunakan sekrup sds langsung pada puncak gelombang floordeck di sepanjang balok perimeter, mempercepat persiapan sebelum proses pengecoran dimulai.': 'Fast screw-fix installation directly onto decking crests along perimeter beams speeds up pre-pour preparation.',
  'end stop terintegrasi sempurna dengan profil dek lantai kencana ecodeck 1000 dan kf-620.': 'End Stop integrates seamlessly with KENCANA Ecodeck 1000 and KF-620 decking profiles.',
  'end stop terintegrasi sempurna dengan profil dek lantai kencana ecodeck 1000 dan kf 620.': 'End Stop integrates seamlessly with KENCANA Ecodeck 1000 and KF 620 decking profiles.',
  'batang hollow kencana diproduksi dari baja lapis aluminium-seng zinium berkualitas tinggi berstandar sni, memberikan ketahanan superior terhadap karat bahkan pada area dengan kelembapan tinggi.': 'KENCANA hollow framing is fabricated from SNI-certified Zinium steel, delivering superior corrosion resistance even in humid ceiling plenums.',
  'geometri profil persegi presisi dengan motif rusuk pengaku timbul (emboss) meningkatkan modulus penampang, menghasilkan rangka yang kokoh, lurus sempurna, dan tidak melendut saat dipasang.': 'Precision square profiles with embossed stiffener ribs increase section modulus, producing straight, rigid, and permanently sag-free framing.',
  'ketebalan bahan seragam dan konsisten menjamin daya pegang sekrup sds lebih kuat, mempercepat waktu pengerjaan tukang, dan menghasilkan bidang plafon yang rata rapi tanpa gelombang.': 'Consistent thickness guarantees high screw holding power, accelerates installation, and delivers flat, wave-free finished ceiling planes.',
  'kompatibel untuk berbagai sistem rangka plafon gantung gipsum, kalsiboard, partisi dinding, dan kanopi minimalis.': 'Fully compatible with suspended gypsum grids, fiber cement boards, wall partitions, and minimalist canopies.',
  'kanalum kencana diproduksi dari baja lapis aluminium-seng (hot-dip az 100) bermutu tinggi yang langsung siap pasang di lokasi proyek tanpa memerlukan proses pembersihan atau pengecatan anti karat tambahan.': 'KENCANA Kanalum is formed from hot-dip AZ100 Zinium steel, ready for immediate on-site assembly without degreasing or anti-rust painting.',
  'ketebalan profil yang presisi hingga 3.20 mm memberikan daya dukung struktural optimal untuk menopang bentang rangka atap, kanopi industri, serta struktur portal pergudangan bentang lebar.': 'Precision thickness up to 3.20 mm delivers heavy structural load capacity for roof trusses, industrial canopies, and long-span warehouses.',
  'hadir dengan opsi lubang trekstang pabrikasi presisi yang simetris, mempercepat pemasangan batang pengaku (sag rod) serta mengeliminasi pekerjaan bor manual di ketinggian yang berisiko.': 'Available with symmetrical factory sag rod holes, accelerating sag rod assembly and eliminating dangerous manual drilling at height.',
  'baja struktural kanal c berlapis az 100 tahan terhadap paparan cuaca tropis dan lingkungan industri.': 'AZ100 coated structural C-channel steel resists harsh tropical weather and industrial ambient atmospheres.',
  'geometri rusuk gelombang setinggi 54 mm dengan bentang efektif 620 mm memberikan momen inersia penampang tinggi, memampukan pengecoran bentang lantai lebih panjang dengan tiang penopang minimal.': '54 mm deep ribs across a 620 mm effective width provide a high moment of inertia, enabling longer slab spans with minimal temporary propping.',
  'motif emboss sirip berulir timbul di sepanjang dinding rusuk memberikan lekatan mekanis (mechanical interlock) yang sangat kuat dengan beton cor, menghasilkan aksi komposit lantai yang solid dan kaku.': 'Embossed ribs along wave webs create powerful mechanical interlock with cured concrete, forming a solid, rigid composite slab assembly.',
  'desain profil trapesium kf-620 menghemat kebutuhan volume adukan cor beton hingga 18% dibandingkan pelat lantai datar konvensional, sekaligus mengurangi beban mati struktural pada pondasi.': 'KF-620 trapezoidal profile saves up to 18% concrete volume compared to solid flat slabs, significantly reducing building foundation dead weight.',
  'desain profil trapesium kf 620 menghemat kebutuhan volume adukan cor beton hingga 18% dibandingkan pelat lantai datar konvensional, sekaligus mengurangi beban mati struktural pada pondasi.': 'KF 620 trapezoidal profile saves up to 18% concrete volume compared to solid flat slabs, significantly reducing building foundation dead weight.',
  'dirancang khusus untuk konstruksi gedung bertingkat komersial, rumah sakit, mezanin pergudangan, dan lantai industri beban berat.': 'Engineered specifically for multi-story commercial buildings, hospitals, logistics mezzanines, and industrial heavy-load floors.',
  'profil tiang c-stud kencana diproduksi dengan kepresisian dimensi tinggi, memastikan dinding partisi tegak lurus sempurna, siku, dan tidak mengalami distorsi puntir setelah papan terpasang.': 'KENCANA C-Stud members are manufactured to tight dimensional tolerances, ensuring partitions stay plumb, square, and torsion-free.',
  'dilengkapi lubang jalur kabel (service hole) pabrikasi berbentuk oval dengan interval teratur, memudahkan instalasi pipa conduit listrik, kabel data, dan pipa plumbing tanpa perlu melubangi manual.': 'Factory pre-punched oval service holes at regular intervals allow fast routing of electrical conduits, data cables, and plumbing pipes.',
  'permukaan sayap metal stud dilengkapi pola rusuk knurling anti-selip yang memandu ujung sekrup sds mencengkeram cepat dan akurat, mencegah mata bor meleset saat pemasangan papan partisi.': 'Knurled flange surfaces prevent screw tips from skidding, ensuring fast, positive screw driving during board attachment.',
  'solusi rangka partisi tahan api, anti rayap, dan kokoh untuk gedung perkantoran, perhotelan, rumah sakit, dan hunian bertingkat.': 'Fire-rated, termite-proof, and robust wall framing solution for offices, hotels, hospitals, and residential towers.',
  'permukaan sayap u runner dirancang rata dengan lebar presisi untuk mencengkeram dasar dan kepala tiang metal stud secara rapat, menghasilkan rangka dinding yang kokoh dan tidak bergetar.': 'Precision flat flanges hug Metal Stud ends tightly, producing a rigid, rattle-free partition wall assembly.',
  'profil u runner dapat disesuaikan untuk berbagai ketebalan partisi dinding gipsum, kalsiboard, maupun aplikasi penutup plafon drop ceiling dan dinding akustik.': 'Adaptable for various wall thicknesses using gypsum, fiber cement boards, acoustic panels, or drop ceiling bulkheads.',
  'dibuat dari baja lapis zinium g550 berkualitas tinggi berstandar sni, memberikan ketahanan prima terhadap kelembapan lantai dasar dan mencegah karat struktural.': 'Fabricated from SNI-certified Zinium G550 steel, providing superior resistance against rising slab moisture and rust.',
  'komponen dasar penentu kelurusan dan kestabilan sistem dinding partisi baja ringan kencana.': 'Essential foundation track determining the straightness and stability of KENCANA partition wall systems.',
  'profil siku wall angle kencana dibentuk dengan sudut tekuk presisi 90° tanpa distorsi, menjamin garis batas tepi plafon terpasang rapi, lurus sempurna, dan rata di sepanjang dinding ruangan.': 'Folded to a crisp, distortion-free 90° angle, ensuring ceiling perimeter edges are straight, level, and seamlessly aligned.',
  'diproduksi dari baja lapis zinium berkualitas sni yang tahan terhadap kelembapan dinding plesteran, mencegah timbulnya bercak karat atau korosi pada sambungan tepi plafon.': 'Formed from SNI Zinium steel resistant to masonry moisture, preventing rust staining along ceiling perimeter joints.',
  'berfungsi sebagai tumpuan perimeter kokoh untuk menahan ujung batang hollow maupun furing, mendistribusikan beban tepi penutup plafon secara merata dan mencegah retak sudut.': 'Serves as a sturdy perimeter seat supporting hollow or furing channel ends, evenly distributing edge loads and preventing corner cracks.',
  'komponen esensial untuk penyelesaian tepi plafon gipsum, kalsiboard, pvc, dan drop ceiling bertingkat.': 'Essential edge component for finishing gypsum, fiber cement, PVC, and multi-tier drop ceiling borders.',
  'kawat baja mutu tinggi u-50 dengan kuat tarik leleh karakteristik 5.000 kg/cm² memberikan daya tahan beban geser dan lentur superior pada pelat lantai beton bertulang.': 'High-tensile U-50 steel wire with 5,000 kg/cm² yield strength provides superior shear and bending load capacity in reinforced concrete slabs.',
  'diproduksi menggunakan mesin las listrik otomatis berteknologi tinggi, menjamin setiap titik pertemuan kawat terikat homogen dengan kekuatan geser las minimal 2.500 kg/cm².': 'Fabricated with automated electrical welding, guaranteeing homogeneous joint welds with shear resistance exceeding 2,500 kg/cm².',
  'format lembaran siap pasang meniadakan pekerjaan potong dan rakit besi manual di proyek, menghemat waktu pemasangan tulangan hingga 50% serta meminimalisir sisa potongan besi (scrap).': 'Ready-to-lay sheet format eliminates manual rebar tying on-site, cutting reinforcement labor time by up to 50% and minimizing scrap steel waste.',
  'standar tulangan pelat beton sni untuk lantai bertingkat, jalan lingkungan, pelat lantai pabrik, dan perkuatan dinding geser (shear wall).': 'Official SNI slab reinforcement standard for suspended floors, concrete driveways, factory floors, and shear walls.',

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
  'kapasitas aliran air maksimal untuk curah hujan tinggi': 'Maximum rainwater drainage capacity for high rainfall climates.',
  'sekrup sds anti karat dilengkapi topi pelindung seal karet upvc kedap air untuk mencegah celah pada lubang sekrup.': 'Anti-rust SDS screws with watertight uPVC rubber seal caps to eliminate screw penetration gaps.',
  'dengan bentang sayap 350 mm dan tinggi puncak 120 mm, nok standar kencana dapat menyesuaikan berbagai sudut kemiringan atap (15° hingga 45°), memberikan penutupan bubungan yang kedap dan serbaguna.': 'With a 350 mm wingspan and 120 mm peak height, KENCANA Standard Ridge Cap adapts to various roof pitches (15° to 45°), providing versatile, watertight peak coverage.',
  'melindungi loteng dan plafon bangunan dari rembesan air hujan lebat disertai angin, sekaligus mencegah serangga dan hewan kecil bersarang di puncak atap.': 'Shields building attics and ceilings from heavy wind-driven rain while preventing pests and small animals from nesting along the ridge peak.',
  'lapisan zinium memberikan perlindungan jangka panjang terhadap karat dan korosi asam hujan di wilayah tropis indonesia.': 'Zinium coating delivers long-term barrier protection against rust and acid rain corrosion across tropical climates.',
  'terbuat dari baja ringan bj. las g550 dengan kekuatan tarik minimal 550 mpa, memberikan daya tahan ekstra terhadap beban dan benturan.': 'Fabricated from high-tensile Bj. LAS G550 steel with a minimum tensile strength of 550 MPa, ensuring superior impact and load resistance.',
  'bobot yang ringan memudahkan pemasangan serta mengurangi beban pada struktur rangka atap.': 'Lightweight structure facilitates easy assembly and reduces roof framing dead load.',
  'diproduksi dengan teknologi modern untuk hasil yang presisi, rapi': 'Manufactured with advanced technology for high precision and clean, plumb results.',
  'dirancang untuk menghadapi panas terik, hujan deras, dan kelembapan tinggi tanpa mengurangi kualitas dan daya tahannya.': 'Engineered to withstand intense tropical sun, torrential rains, and high humidity without degrading.',
  'menambah kesan elegan pada atap rumah anda': 'Adds an elegant, sophisticated touch to your residential roof facade.',
  'dilengkapi dengan pelapis aluminium seng yang melindungi dari korosi.': 'Equipped with aluminum-zinc protective coating providing multi-decade corrosion defense.',
  'profil atap gelombang simetris 1000 mm yang umum dipadukan dengan nok standart.': '1000 mm symmetrical corrugated roof profile commonly paired with Standard Ridge Caps.',
  'atap 5 gelombang dengan alur pengaman anti kebocoran tinggi.': '5-wave roof profile with high-integrity anti-leak capillary grooves.',
  'sekrup pengunci nok pada gelombang atap dengan washer karet epdm elastis tahan panas.': 'Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers preventing leaks.',
  'bentuk sudut dan sayap nok yang disesuaikan secara akurat dengan kemiringan atap genteng metal, memberikan kerapatan sempurna pada pertemuan puncak serta jurai luar bangunan hunian.': 'Ridge angle and flange geometry precision-matched to metal tile roof pitches, providing seamless sealing at peaks and hip intersections.',
  'mencegah air hujan angin menerobos ke bagian bawah rangka atap sekaligus mempercantik garis estetika arsitektur mahkota atap bangunan anda.': 'Prevents wind-driven rain from penetrating the roof framing while refining architectural roofline aesthetics.',
  'menyatu rapi dengan garis lekuk genteng metal menghadirkan mahkota atap hunian yang kokoh, elegan, dan tahan bocor seumur bangunan.': 'Blends seamlessly with metal tile contours to create a sturdy, elegant, and lifetime leak-free roof crown.',
  'genteng metal tradisional dengan profil gelombang anggun dan bobot ekstra ringan.': 'Traditional metal roof tile featuring graceful wave curves and ultra-lightweight performance.',
  'genteng metal berpasir alami peredam bising hujan lebat dan penahan panas surya.': 'Natural stone-coated metal tile dampening heavy rain noise and blocking solar radiation.',
  'baut pengikat nok pada reng baja ringan dengan ring washer karet epdm elastis anti bocor.': 'Ridge cap fasteners for lightweight steel battens equipped with elastic EPDM rubber washers preventing leaks.',
  'profil tekukan spc (special profile cap) memberikan momen inersia yang tinggi sehingga lembaran nok tidak mudah melengkung atau bergetar saat diterpa angin kencang.': 'Special Profile Cap (SPC) bends deliver high moment of inertia, preventing ridge sheets from flexing or vibrating under wind gusts.',
  'menutup celah di puncak atap secara rapat dan kuat, menjaga area bawah atap tetap kering, bersih, dan bebas bocor.': 'Firmly and tightly seals roof ridge gaps, keeping sub-roof areas clean, dry, and completely leak-free.',
  'profil tekukan khusus spc meningkatkan daya tahan terhadap benturan dan getaran angin tanpa risiko berkarat.': 'Engineered SPC profile contours enhance resistance against impact and wind vibrations without corrosion risk.',
  'atap gelombang simetris 1000 mm yang sangat cocok menggunakan nok spc.': '1000 mm symmetrical corrugated roof profile perfectly paired with SPC Ridge Caps.',
  'baut pengunci nok pada gelombang atap dengan washer karet epdm elastis tahan panas.': 'Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers.',
  'zinium natural spangle': 'Zinium Natural Spangle',
  'charcoal black': 'Charcoal Black',
  'solid white': 'Solid White',
  'bekerja secara otomatis memanfaatkan perbedaan tekanan termal (thermosiphon) dan hembusan angin luar untuk memutar sirip turbin, mengeluarkan hawa panas dan polutan udara secara terus menerus.': 'Operates continuously without electricity by harnessing thermal thermosiphon differentials and natural wind to spin turbine vanes, exhausting hot air and indoor pollutants.',
  'membantu meningkatkan produktivitas kerja dengan menciptakan lingkungan kerja pabrik atau gudang yang sejuk, kering, dan bebas dari pengap.': 'Boosts workplace productivity by maintaining cool, dry, and well-ventilated factory and warehouse environments.',
  'material aluminium tahan cuaca dengan sistem putaran bearing kedap debu dan air, berputar hening tanpa suara bising.': 'Weather-resistant aluminum construction with dust and water-sealed bearings, ensuring smooth, silent 24/7 rotation.',
  'terbuat dari material berkualitas tinggi yang kuat, kokoh, dan presisi untuk hasil pemasangan yang sempurna.': 'Crafted from premium, durable, and dimensionally accurate materials for a flawless, long-lasting assembly.',
  'ukuran yang akurat dan konsisten memastikan pemasangan lebih mudah dan rapi tanpa celah.': 'Consistent dimensional accuracy ensures faster, gap-free, and aesthetically clean installation.',
  'dirancang untuk mempermudah proses instalasi plafon, cocok untuk berbagai jenis proyek konstruksi.': 'Designed to streamline ceiling installation across diverse residential and commercial construction projects.',
  'finishing halus dan rapi memberikan kesan lebih estetik dan premium pada hasil akhir pemasangan.': 'Smooth, refined factory finish delivers an aesthetically premium and polished look to completed ceilings.',
  'plat penyesuai lekuk gelombang atap spandek untuk dudukan pangkon turbin yang rata dan kedap air.': 'Spandek roof profile adapter plate providing a level, watertight base for turbine ventilator installation.',
  'baut pengunci pangkon turbin pada gording baja dengan washer karet epdm elastis anti bocor.': 'Turbine mounting base bolts for steel purlins with elastic EPDM washers preventing roof leaks.',
  'sesuai uu sni no. 8399 2017': 'Compliant with Indonesian National Standard Law SNI NO. 8399 2017',
  'sudah memiliki sni bjlas 4096:2007/2019': 'Certified with SNI BjLAS 4096:2007/2019 standards',
  'sehingga kekuatan produk lebih kuat dan kokoh': 'Delivers enhanced structural strength and rigidity',
  'desain profil inovatif yang resmi bersertifikat haki': 'Innovative profile design officially certified with IPR patent rights',
  'untuk perhitungan struktur rangka dan beban': 'Engineered with MaxiCAD software for precise structural frame and load calculations',
  'teruji laboratorium independen untuk memastikan kekuatan tarik maksimal': 'Rigorously tested by independent laboratories to guarantee maximum tensile strength',
  'kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal': 'Distinct visible steel spangle crystallization indicating optimal coating quality',
  'material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi': 'Galvalume alloy material renowned for superior rust and corrosion resistance',
  'self drilling screw (sds),juga disebut sekrup tek, mirip dengan sekrup lembaran logam, tetapi dengan ujung ‘model mata bor’ yang mengebor sendiri lubang pilotnya.': 'Self-drilling screw (SDS), also known as TEK screw, featuring a drill-point tip that creates its own pilot hole in steel framing.',
  'menghasilkan celah estetis 1 cm seragam di sekeliling ruangan, menciptakan kesan plafon melayang yang modern dan minimalis.': 'Creates a crisp, uniform 1 cm perimeter shadow reveal, delivering a luxurious modern floating ceiling effect.',
  'mengeliminir pertemuan langsung antara papan gypsum dengan dinding acian, mencegah retak rambut pada sambungan perimeter akibat getaran atau pergerakan struktur.': 'Eliminates direct contact between plasterboard and masonry walls, preventing perimeter hairline cracking from structural movement.',
  'terbuat dari baja lapis aluminium-zinc berdaya tahan tinggi yang tidak memuai, anti lapuk, dan tahan korosi dalam kelembaban tinggi.': 'Made from high-grade aluminium-zinc coated steel that resists thermal expansion, rot, and high-humidity corrosion.',
  'batang hollow pengaku dan pembagi jarak rangka plafon yang disambung secara presisi ke bibir shadow line.': 'Rigid hollow batten spacing members precision-connected to Shadow Line perimeter flanges.',
  'siku penumpu perimeter dinding untuk bagian ruangan atau area plafon yang tidak menggunakan celah tali air.': 'Perimeter wall support angle for ceiling areas where architectural shadow reveals are not required.',
  'sekrup berkepala bugle tajam dengan black phosphated coating, mengikat kuat papan gypsum ke rangka tanpa meleset.': 'Sharp bugle-head fasteners with black phosphate coating, securely driving gypsum boards into framing without stripping.',
  'pita kertas berpori dan compound kompon perata untuk menyempurnakan pertemuan batas gypsum dan celah shadow line.': 'Porous joint paper tape and finishing compound to smoothly blend drywall edges with Shadow Line reveals.',
  'memiliki banyak gelombang simetris yang memperkuat kekakuan lembaran genteng dalam menampung debit curah hujan deras tropis dan mencegah terjadinya luapan air.': 'Features multiple symmetrical ribs that enhance tile rigidity, handling heavy tropical downpours and preventing water overflow.',
  'dilengkapi alur kapiler interlocking presisi tinggi pada bagian sambungan samping, memastikan tidak ada celah air merembes bahkan saat diterpa angin kencang.': 'Equipped with high-precision interlocking capillary grooves at side laps, ensuring zero water seepage even under high winds.',
  'dibuat dengan bahan dasar baja lapis zinium berkekuatan tinggi yang tahan terhadap cuaca ekstrem serta tidak membebani struktur konstruksi atap bangunan.': 'Manufactured from high-strength Zinium steel that withstands extreme weather without overburdening the roof framing.',
  'aliran pembuangan limpasan air hujan lebih optimal mencegah genangan dan luapan.': 'Optimized rainwater runoff discharge effectively prevents ponding and overflow.',
  'bobot yang lebih ringan memudahkan pemasangan': 'Lighter weight makes handling and installation faster and easier.',
  'jarak dan panjang dapat disesuaikan dengan kebutuhan rangka atap': 'Batten spacing and sheet length can be customized to match roof framing requirements.',
  'bobot ekstra ringan mengurangi beban mati struktur rangka bangunan.': 'Ultra-lightweight profile reduces the dead load on building structural frames.',
  'tersedia beragam pilihan warna elegan yang selaras dengan konsep hunian.': 'Available in a variety of elegant colors that harmonize with residential architectural concepts.',
  'penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng cakra dari tempias air.': 'Metal tile ridge cap precision-contoured to snugly seal the peak seams of Cakra tiles against wind-blown rain.',
  'pilihan nok melengkung aerodinamis memberikan kesan atap klasik tradisional yang rapi dan elegan.': 'Aerodynamic curved ridge cap delivering a neat and elegant traditional classic roof appearance.',
  'sekrup ini biasanya memiliki ulir yang lebih dalam dan titik yang tajam, serta seringkali dilapis fosfat untuk mencegah korosi.': 'Features deeper threads and a sharp piercing point, pre-coated with phosphate to prevent corrosion.',
  'dengan berat hanya 1/10 dari genteng beton atau keramik konvensional, genteng klasik kencana meringankan beban konstruksi bangunan secara signifikan, menjadikannya sangat aman untuk struktur di zona rawan gempa maupun tanah gambut.': 'Weighing only 1/10 of conventional concrete or ceramic tiles, KENCANA Classic Tile substantially reduces structural dead loads, making it exceptionally safe for earthquake-prone zones and peat soil.',
  'menggabungkan keindahan lekuk atap tradisional nusantara dengan keandalan teknologi pelipatan baja modern dan alur kapiler samping yang memutus rembesan air hujan akibat daya hisap kapilaritas.': 'Combines traditional Indonesian curved roof aesthetics with modern steel roll-forming technology and side capillary grooves to block water penetration from capillary action.',
  'hadir dengan lekukan khas genteng tradisional nusantara berpadu baja lapis seng-aluminium kualitas prima yang anti bocor dan tahan korosi puluhan tahun.': 'Presents traditional heritage roof contours paired with premium zinc-aluminium coated steel for decades of leak-proof and corrosion-resistant performance.',
  'penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng klasik dari tempias air.': 'Metal tile ridge cap precision-contoured to snugly seal the peak seams of Klasik tiles against wind-blown rain.',
  'lapisan butiran batu alam alami yang terikat kuat pada permukaan baja zinium secara efektif mereduksi kebisingan rintik hujan lebat tropis serta menahan radiasi panas matahari, membuat ruangan di bawahnya jauh lebih sejuk dan hening.': 'Natural stone granule coating firmly bonded to Zinium steel effectively dampens tropical rain noise and reflects solar radiation, keeping interiors cooler and quieter.',
  'kombinasi lekukan gelombang yang mampu menampung debit air hujan berkapasitas tinggi serta sistem overlap dengan alur kapiler ganda menjamin atap bebas rembesan dan tidak bocor dalam kondisi cuaca paling ekstrem sekalipun.': 'High-capacity water runoff wave valleys paired with double capillary overlap seams ensure 100% watertight protection under the most extreme weather conditions.',
  'struktur profil berkarakter kuat memberikan ketahanan terhadap beban lentur dan benturan, dilapisi zinium berkualitas tinggi yang anti karat.': 'Rigidly contoured profile offers high bending and impact resistance, protected by premium rust-resistant Zinium coating.',
  'penutup bubungan genteng metal dengan taburan pasir batu alam yang serasi dan menutup rapat titik temu atap dari tempias air.': 'Metal tile ridge cap with matching natural stone granule finish, tightly sealing roof peak joints against wind-blown rain.',
  'memiliki profil lengkung gelombang dengan kedalaman 25 mm, genteng tora-tora kencana memberikan kapasitas tampung dan laju alir air hujan terbesar untuk mencegah luapan air pada bidang atap luas di musim hujan tropis.': 'Engineered with 25 mm deep curved wave profiles, KENCANA Tora-Tora provides superior water drainage capacity to prevent rainwater overflow across expansive roof areas.',
  'desain alur kapiler interlocking presisi tinggi pada sambungan samping menahan tekanan angin kencang sekaligus menghentikan penetrasi air kapiler, menjadikan atap hunian terlindungi sempurna.': 'Precision interlocking capillary grooves on side laps resist high wind pressure while halting capillary water intrusion for total home protection.',
  'kombinasi lekuk gelombang dalam yang kokoh dengan baja paduan zinium memberikan kekuatan mekanis tinggi sekaligus perlindungan terhadap karat.': 'The combination of sturdy deep wave contours and Zinium alloy steel provides superior mechanical strength and lasting rust protection.',
  'penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng tora-tora dari tempias air.': 'Metal tile ridge cap precision-contoured to snugly seal the peak seams of Tora-Tora tiles against wind-blown rain.',
  'dibuat dengan teknologi crimping presisi tinggi, nok atap lengkung dirancang khusus untuk mengikuti lekukan bidang atap busur tanpa perlu dipaksa atau ditekuk manual di lapangan, menjamin hasil rapi dan kedap air.': 'Manufactured with high-precision crimping technology, Curved Roof Ridge Caps follow arched roof contours without forcing on-site, ensuring a neat, watertight seal.',
  'memberikan perlindungan optimal pada puncak kubah dan kanopi lengkung dari terpaan angin badai dan tempias air hujan deras.': 'Delivers optimal peak protection for domed and barrel-vault canopies against stormy winds and driving rain.',
  'terpasang sempurna mengikuti lengkungan atap kanopi dan gedung tanpa celah, memberikan perlindungan cuaca maksimal serta estetika modern.': 'Mounts seamlessly along curved canopies and building arches without gaps, delivering maximum weather defense and modern aesthetics.',
  'lembaran atap gelombang yang diproses lengkung presisi pabrik.': 'Corrugated roof sheets factory crimp-curved with high dimensional precision.',
  'bentuk setengah lingkaran yang halus tidak hanya menambah keindahan atap tetapi juga meminimalkan hambatan angin badai, menjadikannya pilihan sangat aman bagi wilayah pesisir dan dataran tinggi.': 'Smooth semi-circular profile elevates roof aesthetics while reducing aerodynamic wind drag, making it ideal for coastal and highland structures.',
  'sistem tumpangan presisi antar-lembaran nok bulat memastikan tidak ada celah air merembes masuk ke bagian loteng atau plafon bangunan.': 'Precision lap system between round ridge pieces ensures zero water seepage into the attic space or ceiling envelope.',
  'memberikan sentuhan arsitektur mewah pada puncak atap dengan ketahanan anti korosi unggul dari baja zinium.': 'Adds a luxurious architectural touch to roof peaks with superior corrosion resistance from Zinium steel.',
  'genteng metal klasik yang sangat serasi dipadukan dengan nok bulat melengkung.': 'Classic metal roof tiles matching beautifully with curved round ridge caps.',
  'genteng metal berpasir alami yang cocok menggunakan nok bulat varian rocky.': 'Natural stone-coated metal tiles paired with Rocky round ridge caps.',
  'didesain presisi dengan lekukan cropping yang mengikuti kontur puncak lembaran atap, menutup sempurna ruang celah dari terpaan angin badai dan tempias air hujan deras.': 'Precision-designed with cropped flutes matching corrugated sheet contours, completely sealing peak voids against gale-force rain.',
  'terbuat dari material baja paduan seng-aluminium zinium berkualitas tinggi yang tahan terhadap paparan cuaca tropis ekstrem, panas matahari, dan asam air hujan.': 'Made from premium Zinium zinc-aluminium alloy steel resistant to extreme tropical weather, intense sun, and acidic rainwater.',
  'menutup sempurna celah gelombang atap seng/baja ringan sehingga bebas dari tempias angin kencang dan rembesan air.': 'Flawlessly seals corrugated lightweight steel roof gaps, eliminating wind-driven rain penetration and water seepage.',
  'sekrup pengunci nok pada gelombang atap dengan washer karet epdm elastis tahan panas dan anti bocor.': 'Ridge cap fastener screws with heat-resistant elastic EPDM rubber washers preventing leaks.',
  'komponen pelindung sisi pinggir dan perbatasan antara dinding dengan ujung nok cropping.': 'Protective flashing for perimeter roof edges and wall-to-cropping ridge transitions.',
  'profil atap gelombang simetris lebar 1000 mm yang sangat cocok dipadukan dengan nok cropping.': '1000 mm wide symmetrical corrugated roof profile perfectly paired with Cropping Ridge Caps.'
}

// 3. Technical Specifications Labels & Values
export const SPEC_LABELS_EN: ProductTextMap = {
  'sni bahan': 'Material Standard',
  'sni profil': 'Profile Standard',
  'dimensi rong': 'Opening Dimensions',
  'opening dimensions': 'Opening Dimensions',
  'dimensi pintu': 'Door Dimensions',
  'door dimensions': 'Door Dimensions',
  'tebal pintu': 'Door Thickness',
  'door thickness': 'Door Thickness',
  'panjang blade': 'Blade Length',
  'lebar blade': 'Blade Width',
  'tinggi blade': 'Blade Height',
  'tipe ukuran standar': 'Standard Product Sizes',
  'detail produk': 'Product Details',
  'pilihan lapisan': 'Insulation Option',
  'garansi warna': 'Color Warranty',
  'standar': 'Standard',
  'grade': 'Steel Grade',
  'penghematan beton': 'Concrete Savings',
  'hemat cor': 'Concrete Volume Savings',
  'mata bor': 'Drill Bit Size',
  'spasi': 'Spacing',
  'mutu': 'Steel Grade Quality',
  'tinggi profil furing': 'Furing Profile Height',
  'tinggi sayap': 'Flange Height',
  'lebar bibir furing': 'Furing Lip Width',
  'furing tinggi profil': 'Furing Profile Height',
  'furing lebar bibir': 'Furing Lip Width',
  'furing tinggi sayap': 'Furing Flange Height',
  'furing ketebalan': 'Furing Thickness',
  'furing panjang': 'Furing Length',
  'hanger tinggi profil': 'Hanger Profile Height',
  'hanger lebar bibir': 'Hanger Lip Width',
  'aksesori komponen': 'Accessory Component',
  'ulir': 'Thread Type',
  'ukuran 1': 'Size 1',
  'ukuran 2': 'Size 2',
  'celah': 'Clearance Gap',
  'pilihan ukuran': 'Size Options',
  'spec': 'Specification',
  'kualitas': 'Quality Standard',
  'garansi': 'Warranty',
  'lebar bibir': 'Lip Width',
  'ukuran ulir': 'Thread Size',
  'lebar sisi': 'Side Width',
  'tinggi mur': 'Nut Height',
  'karakteristik': 'Characteristics',
  'beban': 'Load Capacity',
  'perawatan': 'Maintenance',
  'pintu km material': 'Bathroom Door Material',
  'pintu ruangan material': 'Interior Door Material',
  'pintu ruangan dimensi': 'Interior Door Dimensions',
  'dimensi pintu ruangan': 'Interior Door Dimensions',
  'koleksi pintu ruangan': 'Interior Door Collection',
  'katalog resmi pintu ruangan': 'Official Interior Door Catalog',
  'dimensi khusus': 'Custom Dimensions',
  'ketebalan rangka': 'Frame Thickness',
  'sistem kunci': 'Locking System',
  'kompatibilitas': 'Compatibility',
  'grade logam': 'Metal Grade',
  'ketahanan karat': 'Corrosion Resistance',
  'desain mekanisme': 'Mechanism Design',
  'mekanisme': 'Operating Mechanism',
  'kapasitas': 'Capacity',
  'ketahanan putar': 'Cycle Durability',
  'inti silinder': 'Cylinder Core',
  'tipe kunci': 'Key Type',
  'material dasar': 'Base Material',
  'elastisitas': 'Elasticity',
  'penempatan': 'Placement',
  'model': 'Model',
  'bantalan': 'Bearing/Seat',
  'lebar efektif ecoclip 1000': 'Ecoclip 1000 Effective Width',
  'lebar efektif ecoclip 690': 'Ecoclip 690 Effective Width',
  'ketebalan material': 'Material Thickness',
  'tipe sambungan': 'Joint Type',
  'kekuatan tarik': 'Tensile Strength',
  'panjang batang': 'Bar Length',
  'profil utama': 'Main Profile',
  'lebar lip (bibir)': 'Lip Width',
  'garansi mutu': 'Quality Warranty',
  'mata sok': 'Socket Size',
  'ketahanan air': 'Water Resistance',
  'tebal daun pintu': 'Door Leaf Thickness',
  'bahan panel': 'Panel Material',
  'kusen': 'Door Frame',
  'arah bukaan': 'Swing Direction',
  'silinder': 'Key Cylinder',
  'reflektivitas': 'Reflectivity',
  'emisivitas': 'Emissivity',
  'tahan panas': 'Thermal Resistance',
  'bebas serat': 'Fiber-Free',
  'tipe insulasi': 'Insulation Type',
  'lebar roll': 'Roll Width',
  'panjang roll': 'Roll Length',
  'uji rambat api': 'Fire Spread Test',
  'distribusi': 'Distribution',
  'jangkauan pasokan': 'Supply Reach',
  'ketebalan lembaran': 'Sheet Thickness',
  'panjang lembaran': 'Sheet Length',
  'kemiringan minimum': 'Minimum Slope',
  'kuat tarik baja': 'Steel Tensile Strength',
  'bentuk profil': 'Profile Geometry',
  'aplikasi khusus': 'Specialized Application',
  'fungsi aplikasi': 'Application Function',
  'tinggi rusuk gelombang': 'Rib Wave Height',
  'jumlah rusuk': 'Number of Ribs',
  'bahan dasar': 'Substrate Material',
  'kualitas mutu': 'Quality Assurance',
  'tegangan batas': 'Yield Limit Stress',
  'sifat': 'Physical Property',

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
  'ukuran kotak': 'Square Sizes',
  'ukuran persegi panjang': 'Rectangular Sizes',
  'ukuran furing': 'Furring Size',
  'ketebalan furing': 'Furring Thickness',
  'komponen sistem furing': 'Furring System Components',
  'ukuran celah (shadow gap)': 'Reveal Gap Size (Shadow Gap)',
  'braket l': 'L-Bracket',
  'tie rod m4 + mur': 'Tie Rod M4 + Nut',
  'ukuran persegi': 'Rectangular Sizes',
  'motif profil': 'Profile Pattern',
  'aplikasi rangka': 'Framing Application',
  'sistem rangka': 'Suspension System',
  'metode perakitan': 'Framing Assembly',
  'penunjang suspensi': 'Compatible Hardware',
  'ukuran siku': 'Corner Angle Size',
  'sudut siku': 'Corner Angle',
  'fungsi perimeter': 'Perimeter Function',
  'fitur permukaan': 'Surface Feature',
  'efek arsitektural': 'Architectural Effect',
  'aplikasi pertemuan': 'Ceiling Interface',
  'bahan baja': 'Steel Material',
  'kekuatan leleh': 'Yield Strength',
  'aplikasi struktur': 'Structural Application',
  'bentuk desain': 'Asymmetric Design',
  'aplikasi dudukan': 'Roof Tile Seating',
  'tipe daun': 'Tile Pattern',
  'aplikasi utama': 'Primary Application',
  'sudut pemasangan': 'Installation Angle',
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
  'panduan & petunjuk instalasi': 'Installation Guide & Instructions',
  'panduan &amp; petunjuk instalasi': 'Installation Guide & Instructions',
  'panduan dan petunjuk instalasi': 'Installation Guide & Instructions',
  'petunjuk pemasangan': 'Installation Guide',
  'panduan & video instalasi': 'Installation Guide & Video',
  'video panduan instalasi': 'Installation Guide Video',
  'video petunjuk pemasangan': 'Installation Guide Video',
  'video demonstrasi pabrik': 'Factory Demonstration Video',
  'aplikasi & panduan pengerjaan': 'Applications & Workmanship Guide',
  'instalasi & ragam aplikasi lapangan': 'Installation & Field Application Range',
  'panduan pengerjaan & keunggulan hollow galvanis': 'Workmanship Guide & Advantages of Galvanized Hollow',
  'tonton di youtube': 'Watch on YouTube',
  'produk terkait': 'Related Products',
  'produk terkait & solusi rangka lainnya': 'Related Products & Framing Solutions',
  'varian': 'Variants',
  'warna': 'Color',
  'pilihan warna': 'Color Options',
  'finishing': 'Finishing',
  'varian finishing': 'Color',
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
  'ujung': 'Tip',
  'kepala': 'Head',
  'aplikasi': 'Application',
  'single layer tebal': 'Single Layer Thickness',
  'double layer tebal': 'Double Layer Thickness',
  'panjang maksimum': 'Maximum Length',
  'spesifikasi kawat spring clip': 'Spring Wire Specification',
  'kawat spring clip': 'Spring Clip Wire',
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
  'ukuran daun': 'Tile / Leaf Size',
  'jumlah daun': 'Number of Tiles / Leaves',
  '*sesuai pemesanan': '*made to order'
}

export const SPEC_VALUES_EN: ProductTextMap = {
  'bahan yang sudah teruji kualitasnya': 'Quality tested material',
  'menjamin bahan material yang digunakan minimum az/as100 dan ketebalan produk terjamin': 'Guarantees minimum AZ/AS100 material and certified product thickness',
  'menjamin bahan material yang digunakan minimum az/as100 & ketebalan terjamin': 'Guarantees minimum AZ/AS100 material and certified product thickness',
  'sesuai permintaan': 'Custom / Upon Request',
  '900 × 2100 mm': '900 × 2100 mm',
  '830 × 2050 mm': '830 × 2050 mm',
  '35 × 0.55 mm': '35 × 0.55 mm',
  '900x2100 mm': '900 × 2100 mm',
  '830x2050 mm': '830 × 2050 mm',
  '35x0.55 mm': '35 × 0.55 mm',
  '900x2100': '900 × 2100 mm',
  '830x2050': '830 × 2050 mm',
  '35x0.55': '35 × 0.55 mm',
  '1200×1000 | 600×800 | 1000×800 mm': '1200×1000 | 600×800 | 1000×800 mm',
  'baja ringan zinium® g550': 'High-Tensile Zinium® G550 Steel',
  'aluminium-zinc': 'Aluminium-Zinc',
  '4096:2007': '4096:2007',
  'tersedia juga dalam lapisan polyurethane': 'Also available in Polyurethane (PU) Layer',
  'tersedia lapisan polyurethane (pu)': 'Available in Polyurethane (PU) Layer',
  '10 tahun (*s&k berlaku)': '10 Years (*T&C Apply)',
  'c 100 s/d c 150': 'C 100 to C 150',
  '*atau custom': '*or custom',
  '100gr/m2 (az100)': '100 g/m² (AZ100)',
  '100gr/m² (az100)': '100 g/m² (AZ100)',
  'keliling alur kusen pintu': 'Door Frame Perimeter Groove',
  'hot-dip 100 gram/m²': 'Hot-Dip 100 g/m²',
  'sni bjlas 4096:2007/2019 & sni 8399:2017': 'SNI BjLAS 4096:2007/2019 & SNI 8399:2017',

  'baja ulir presisi': 'Precision Threaded Steel',
  'sambungan konstruksi baja': 'Steel Construction Joint',
  'baja u-50 sni': 'SNI U-50 Grade Steel',
  'baja galvanis tahan tekan': 'Compression-Resistant Galvanized Steel',
  'baja galvanis tahan getaran': 'Vibration-Resistant Galvanized Steel',
  'plat siku bersayap': 'Flanged Angle Plate',
  'baja galvanis kuat geser': 'High Shear Strength Galvanized Steel',
  'baja karbon galvanis anti korosi': 'Corrosion-Resistant Galvanized Carbon Steel',
  'sesuai kebutuhan (custom)': 'Made to Order (Custom)',
  'baja ulir lapis galvanis': 'Galvanized Coated Threaded Steel',
  'baja zinium g550': 'Zinium G550 Steel',
  '100% tahan air & sabun': '100% Water & Soap Resistant',
  'baja lapis zinium': 'Zinium Coated Steel',
  'anti bau & lembap': 'Anti-Odor & Moisture Resistant',
  'baja zinium g550 sni 4096:2007': 'SNI 4096:2007 Zinium G550 Steel',
  'dinding bata, bata ringan & drywall': 'Brick, AAC Block & Drywall Partition',
  'baja stainless steel tahan beban': 'Heavy-Duty Stainless Steel',
  'disesuaikan dengan berat daun pintu': 'Adjusted to Door Leaf Weight',
  '> 100.000 cycles': '> 100,000 Cycles Tested',
  'anti-pick & smooth operation': 'Anti-Pick & Smooth Operation',
  'pintu ruangan & kamar tidur': 'Interior & Bedroom Doors',
  'pintu interior & kamar tidur': 'Interior & Bedroom Doors',
  'peredam akustik & penahan debu/air': 'Acoustic & Dust/Water Seal',
  'tahan panas & tidak mengeras': 'Heat Resistant & Non-Hardening',
  'residensial & komersial': 'Residential & Commercial',
  'meredam suara & debu': 'Sound & Dust Muffling',
  'elastis & awet': 'Elastic & Long-Lasting',
  'watertight & aesthetics': 'Watertight & Aesthetics',
  'custom (dapat diproduksi roll on site)': 'Custom (Roll On Site Available)',
  'sni 8399:2017': 'SNI 8399:2017 Certified',
  '6.00 meter standar': '6.00 Meter Standard',
  'bebas serangga & lapuk': 'Insect & Rot Free',
  'uv coated & wood texture': 'UV Coated & Wood Texture',
  'polymer composite / baja ringan sni': 'Polymer Composite / SNI Lightweight Steel',
  '100% non-fiber & aman': '100% Fiber-Free & Safe',
  'flame retardant class 1': 'Flame Retardant Class 1',
  'baja lapis zinium sni': 'SNI Zinium Coated Steel',
  'konstruksi & arsitektur': 'Construction & Architecture',
  'baja galvanis anti karat': 'Anti-Rust Galvanized Steel',
  'custom sesuai kebutuhan lapangan (tanpa sambungan)': 'Custom Length to Site Requirements (Seamless)',
  'g550 (≥ 550 mpa, baja mutu tinggi)': 'G550 (≥ 550 MPa, High Tensile Steel)',
  'sni 4096:2007, sni 8399:2017': 'SNI 4096:2007, SNI 8399:2017 Verified',
  'custom sesuai panjang bidang atap': 'Custom Length to Roof Span',
  'trapesium bentang lebar dengan alur kapiler overlap': 'Wide Trapezoidal Span with Overlap Capillary Groove',
  '5 gelombang trapesium dengan rusuk kaku anti-penyok': '5 Trapezoidal Waves with Anti-Dent Rigid Ribs',
  'atap bangunan & dinding cladding eksterior': 'Building Roof & Exterior Cladding Walls',
  '3 gelombang trapesium dengan garis rusuk tengah': '3 Trapezoidal Waves with Center Stiffening Lines',
  '5 gelombang trapesium simetris dengan alur pengaman': '5 Symmetrical Trapezoidal Waves with Safety Capillary',
  'baja lapis paduan aluminium - seng (bjlas)': 'Zinc-Aluminium Alloy Coated Steel BjLAS',
  'penguncian track bawah & atas': 'Bottom & Top Track Interlock',
  'baja karbon keras': 'Case-Hardened Carbon Steel',
  'pengikatan siku ke dinding': 'Angle Anchor to Perimeter Wall',
  'lunak & ulet': 'Soft & Ductile Ductility',

  'sesuai pesanan, diatas 14 meter bisa ros (roll on site)': 'Custom (lengths >14 M available with Roll on Site)',
  'sesuai pesanan, di atas 14 meter bisa ros (roll on site)': 'Custom (lengths >14 M available with Roll on Site)',
  'sesuai pesanan, di atas 14 m bisa ros': 'Custom',
  'sesuai pesanan': 'Made to order',
  'sesuai pesanan (cut-to-length)': 'Made to order (Cut-to-Length)',
  'custom (cut-to-length)': 'Custom (Cut-to-Length)',
  'custom': 'Custom',
  '1000 mm (1 meter)': '1000 mm (1 Meter)',
  'sesuai kebutuhan': 'As required',
  'tergantung pesanan': 'Made to order',
  'tegangan leleh minimum 5500 kg/cm2': 'Minimum yield strength 5,500 kg/cm² (G550)',
  'tegangan leleh minimum 3000 kg/cm2': 'Minimum yield strength 3,000 kg/cm² (G300)',
  '*>14 m dapat menggunakan ros': '*Lengths >14 M can use Roll On Site (ROS)',
  '5° maksimal 60°': '5° Minimum – 60° Maximum',
  'minimal 5° maksimal 60°': '5° Minimum – 60° Maximum',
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
  'zinium, zincalume, colorbond, kirana, & perisai': 'Zinium, Zincalume, Colorbond, Kirana, & Perisai',
  'zinium, zincalume, colorbond, kirana & perisai': 'Zinium, Zincalume, Colorbond, Kirana, & Perisai',
  'baja lapis seng aluminium': 'Zinc-Aluminium Coated Steel',
  'baja mutu tinggi': 'High Tensile Steel',
  'zinium (55% al, 43.5% zn, 1.5% si)': 'Zinium (55% Al, 43.5% Zn, 1.5% Si)',
  '55% aluminium, 43.5% seng, 1.5% silikon': '55% Aluminium, 43.5% Zinc, 1.5% Silicon',
  '55% aluminium, 43.5% zinc, 1.5% silicon': '55% Aluminium, 43.5% Zinc, 1.5% Silicon',
  'pilihan finishing dekoratif bernilai estetika tinggi': 'High aesthetic decorative finishing option',
  'standar sni zinium': 'SNI Standard',
  'standar sni': 'SNI Standard',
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
  '1.000 mm (1 meter)': '1,000 mm (1 Meter)',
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
  'titanium': 'Titanium',
  'off white': 'Off White',
  'coral blue': 'Coral Blue',
  'mintsea green': 'Mintsea Green',
  'cape charcoal': 'Cape Charcoal',
  'heritage red': 'Heritage Red',
  'tobac brown': 'Tobac Brown',
  'night sky': 'Night Sky',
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
  'putih doff (solid white)': 'Matte White (Solid White)',
  'biru doff': 'Matte Blue',
  'biru doff (solid blue)': 'Matte Blue (Solid Blue)',
  'biru': 'Blue',
  'putih': 'White',
  'abu-abu': 'Grey',
  'hitam': 'Black'
}

// 5. Technical Quotes & Tagline Banners
export const TECHNICAL_BANNERS_EN: ProductTextMap = {
  // 40 CTA Technical Banners
  'kr5 750 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran pada pemakaian atap.':
    'KR5 750 is also equipped with a safety groove that functions to prevent leakage in roofing applications.',
  'kr5 750 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran pada pemakaian atap':
    'KR5 750 is also equipped with a safety groove that functions to prevent leakage in roofing applications.',
  'dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran.':
    'Equipped with a concealed fixing system without screws, helping to reduce the risk of leakage.',
  'dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran':
    'Equipped with a concealed fixing system without screws, helping to reduce the risk of leakage.',
  'dilengkapi pula dengan alur pengaman, menjadikan produk ini aman dari kebocoran.':
    'Also equipped with a safety groove, making this product safe from leaks.',
  'dilengkapi pula dengan alur pengaman, menjadikan produk ini aman dari kebocoran':
    'Also equipped with a safety groove, making this product safe from leaks.',
  'sistem overlapping yang rapat membuat atap dapat dipasang tanpa melubangi lembarannya (boltless).':
    'A tight overlapping system allows the roof to be installed without piercing the sheets (boltless).',
  'sistem overlapping yang rapat membuat atap dapat dipasang tanpa melubangi lembarannya (boltless)':
    'A tight overlapping system allows the roof to be installed without piercing the sheets (boltless).',
  'dilengkapi sistem pengunci overlapping yang rapat, memberikan perlindungan optimal untuk bangunan bentang luas.':
    'Equipped with a tight interlocking overlap system, providing optimal protection for wide-span buildings.',
  'dilengkapi sistem pengunci overlapping yang rapat, memberikan perlindungan optimal untuk bangunan bentang luas':
    'Equipped with a tight interlocking overlap system, providing optimal protection for wide-span buildings.',
  'solusi pintu kamar mandi kuat untuk area lembap':
    'Strong bathroom door solution for humid areas',
  'memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan.':
    'Delivers a minimalist and stylish aesthetic for various types of rooms.',
  'memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan':
    'Delivers a minimalist and stylish aesthetic for various types of rooms.',
  'perkuat karakter bangunan dengan louvre kencana yang modern dan fungsional.':
    'Strengthen building character with modern and functional KENCANA Louvre.',
  'perkuat karakter bangunan dengan louvre kencana yang modern dan fungsional':
    'Strengthen building character with modern and functional KENCANA Louvre.',
  'pemasangan parapara kencana menjadi lebih cepat dan praktis berkat sistem klip-lock, tanpa memerlukan baut atau sekrup.':
    'Installation of KENCANA Parapara is faster and more practical thanks to the clip-lock system, without requiring bolts or screws.',
  'pemasangan parapara kencana menjadi lebih cepat dan praktis berkat sistem klip-lock, tanpa memerlukan baut atau sekrup':
    'Installation of KENCANA Parapara is faster and more practical thanks to the clip-lock system, without requiring bolts or screws.',
  'memadukan material berkualitas tinggi dengan finishing premium, ceiling 3d kencana menghadirkan tampilan plafon modern dengan karakter tiga dimensi yang elegan dan berkelas.':
    'Combining high-quality materials with premium finishing, Ceiling 3D KENCANA presents a modern ceiling look with elegant and classy three-dimensional character.',
  'memadukan material berkualitas tinggi dengan finishing premium, ceiling 3d kencana menghadirkan tampilan plafon modern dengan karakter tiga dimensi yang elegan dan berkelas':
    'Combining high-quality materials with premium finishing, Ceiling 3D KENCANA presents a modern ceiling look with elegant and classy three-dimensional character.',
  'hollow baja ringan kencana menciptakan rangka plafon yang kuat dan kokoh dengan material tahan karat serta motif rusuk emboss timbul.':
    'KENCANA Lightweight Steel Hollow creates a strong and sturdy ceiling frame with rust-resistant material and embossed rib motif.',
  'hollow baja ringan kencana menciptakan rangka plafon yang kuat dan kokoh dengan material tahan karat serta motif rusuk emboss timbul':
    'KENCANA Lightweight Steel Hollow creates a strong and sturdy ceiling frame with rust-resistant material and embossed rib motif.',
  'menjaga beton tetap pada area pengecoran agar hasilnya lebih rapi dan minim pemborosan.':
    'Keeps concrete within the casting area for neater results and minimal waste.',
  'menjaga beton tetap pada area pengecoran agar hasilnya lebih rapi dan minim pemborosan':
    'Keeps concrete within the casting area for neater results and minimal waste.',
  'metal stud dilengkapi lubang jalur kabel yang memudahkan instalasi sehingga lebih praktis dan efisien.':
    'Metal Stud is equipped with cable routing holes that facilitate installation, making it more practical and efficient.',
  'metal stud dilengkapi lubang jalur kabel yang memudahkan instalasi sehingga lebih praktis dan efisien':
    'Metal Stud is equipped with cable routing holes that facilitate installation, making it more practical and efficient.',
  'u runner memiliki presisi tinggi berfungsi sebagai dudukan atas dan bawah metal stud, membantu menjaga dinding partisi tetap kokoh, tegak, dan presisi pada sudut 90°.':
    'High-precision U Runner functions as top and bottom track for Metal Studs, helping keep partition walls sturdy, plumb, and precise at a 90° angle.',
  'u runner memiliki presisi tinggi berfungsi sebagai dudukan atas dan bawah metal stud, membantu menjaga dinding partisi tetap kokoh, tegak, dan presisi pada sudut 90°':
    'High-precision U Runner functions as top and bottom track for Metal Studs, helping keep partition walls sturdy, plumb, and precise at a 90° angle.',
  'dapat dibentuk disesuaikan dengan berbagai kebutuhan konstruksi atap.':
    'Can be formed to suit various roof construction requirements.',
  'dapat dibentuk disesuaikan dengan berbagai kebutuhan konstruksi atap':
    'Can be formed to suit various roof construction requirements.',
  'dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran.':
    'Equipped with a concealed fixing system without screws, helping to reduce the risk of leakage.',
  'dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran':
    'Equipped with a concealed fixing system without screws, helping to reduce the risk of leakage.',
  'desain profil garis di bagian tengah menambah kekuatan atap sekaligus membantu mengalirkan air hujan deras dengan lebih lancar.':
    'The center rib line profile design reinforces roof strength while helping heavy rainwater flow more smoothly.',
  'desain profil garis di bagian tengah menambah kekuatan atap sekaligus membantu mengalirkan air hujan deras dengan lebih lancar':
    'The center rib line profile design reinforces roof strength while helping heavy rainwater flow more smoothly.',
  'atap 10 gelombang dirancang untuk bangunan dengan bentang lebar dan kemiringan landai, serta dilengkapi alur pengaman yang membantu mengurangi risiko kebocoran.':
    '10-wave roof designed for wide-span buildings with gentle slopes, equipped with safety grooves to help reduce the risk of leaks.',
  'atap 10 gelombang dirancang untuk bangunan dengan bentang lebar dan kemiringan landai, serta dilengkapi alur pengaman yang membantu mengurangi risiko kebocoran':
    '10-wave roof designed for wide-span buildings with gentle slopes, equipped with safety grooves to help reduce the risk of leaks.',
  'dirancang untuk memberikan perlindungan maksimal, daya tahan tinggi, dan tampilan yang menawan.':
    'Designed to provide maximum protection, high durability, and a captivating appearance.',
  'dirancang untuk memberikan perlindungan maksimal, daya tahan tinggi, dan tampilan yang menawan':
    'Designed to provide maximum protection, high durability, and a captivating appearance.',
  'sistem overlapping yang saling mengunci membantu mengurangi risiko kebocoran pada atap.':
    'An interlocking overlapping system helps reduce the risk of roof leaks.',
  'sistem overlapping yang saling mengunci membantu mengurangi risiko kebocoran pada atap':
    'An interlocking overlapping system helps reduce the risk of roof leaks.',
  'dilengkapi alur pengaman yang membantu mengurangi risiko kebocoran, meski atap telah dibentuk melengkung.':
    'Equipped with safety grooves that help reduce the risk of leakage, even though the roof has been curved.',
  'dilengkapi alur pengaman yang membantu mengurangi risiko kebocoran, meski atap telah dibentuk melengkung':
    'Equipped with safety grooves that help reduce the risk of leakage, even though the roof has been curved.',
  'design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien.':
    'Round wave design offers added strength and more efficient water drainage.',
  'design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien':
    'Round wave design offers added strength and more efficient water drainage.',
  'sistem pengikat tersembunyi, ecosnap lebih mudah dipasang tanpa sekrup terbuka.':
    'Concealed fastening system, Ecosnap is easier to install without exposed screws.',
  'sistem pengikat tersembunyi, ecosnap lebih mudah dipasang tanpa sekrup terbuka':
    'Concealed fastening system, Ecosnap is easier to install without exposed screws.',
  'dilengkapi lapisan tahan karat untuk membantu mencegah korosi, bahkan di lingkungan lembap.':
    'Equipped with a rust-resistant coating to help prevent corrosion, even in humid environments.',
  'dilengkapi lapisan tahan karat untuk membantu mencegah korosi, bahkan di lingkungan lembap':
    'Equipped with a rust-resistant coating to help prevent corrosion, even in humid environments.',
  'produk ini mampu mereduksi panas dan kebisingan sehingga membuat ruangan tetap sejuk dan nyaman.':
    'This product is able to reduce heat and noise, keeping rooms cool and comfortable.',
  'produk ini mampu mereduksi panas dan kebisingan sehingga membuat ruangan tetap sejuk dan nyaman':
    'This product is able to reduce heat and noise, keeping rooms cool and comfortable.',
  'sistem furing kencana memadukan hanger modular dan batang furing untuk menghasilkan rangka plafon yang kokoh, lurus, dan tahan karat.':
    'The KENCANA Furing System combines modular hangers and furing channels to produce a sturdy, straight, and rust-resistant ceiling frame.',
  'sistem furing kencana memadukan hanger modular dan batang furing untuk menghasilkan rangka plafon yang kokoh, lurus, dan tahan karat':
    'The KENCANA Furing System combines modular hangers and furing channels to produce a sturdy, straight, and rust-resistant ceiling frame.',
  'memiliki banyak gelombang simetris, membuat genteng cakra kencana kokoh menampung debit air hujan deras dan aman dari kebocoran.':
    'Featuring numerous symmetrical waves, KENCANA Cakra Roof Tiles sturdily handle heavy rainfall discharge and remain safe from leaks.',
  'memiliki banyak gelombang simetris, membuat genteng cakra kencana kokoh menampung debit air hujan deras dan aman dari kebocoran':
    'Featuring numerous symmetrical waves, KENCANA Cakra Roof Tiles sturdily handle heavy rainfall discharge and remain safe from leaks.',
  'profil dengan cekungan lebih besar mampu mengalirkan debit air hujan lebih banyak, didukung alur kapiler overlapping yang membantu mencegah kebocoran.':
    'Profiles with larger recesses can discharge greater volumes of rainwater, supported by overlapping capillary grooves that help prevent leaks.',
  'profil dengan cekungan lebih besar mampu mengalirkan debit air hujan lebih banyak, didukung alur kapiler overlapping yang membantu mencegah kebocoran':
    'Profiles with larger recesses can discharge greater volumes of rainwater, supported by overlapping capillary grooves that help prevent leaks.',
  'melindungi dinding dari kerusakan, airclad dapat mengurangi kebutuhan perbaikan dan perawatan rutin pada eksterior bangunan.':
    'Protecting walls from damage, Airclad can reduce the need for repairs and routine maintenance on building exteriors.',
  'melindungi dinding dari kerusakan, airclad dapat mengurangi kebutuhan perbaikan dan perawatan rutin pada eksterior bangunan':
    'Protecting walls from damage, Airclad can reduce the need for repairs and routine maintenance on building exteriors.',
  'spring clip membantu memasang plastik uv dengan lebih rapi dan kuat melalui sistem penjepitan yang praktis.':
    'Spring clips help install UV plastic more neatly and securely through a practical clamping system.',
  'spring clip membantu memasang plastik uv dengan lebih rapi dan kuat melalui sistem penjepitan yang praktis':
    'Spring clips help install UV plastic more neatly and securely through a practical clamping system.',
  'ecodeck kencana dirancang dengan lebar kurang dari 50 cm sehingga lebih praktis dan mudah dalam pemasangan.':
    'KENCANA Ecodeck is designed with a width of less than 50 cm, making it more practical and easy to install.',
  'ecodeck kencana dirancang dengan lebar kurang dari 50 cm sehingga lebih praktis dan mudah dalam pemasangan':
    'KENCANA Ecodeck is designed with a width of less than 50 cm, making it more practical and easy to install.',
  'ecodeck nt kencana memiliki kekakuan struktur lebih tinggi untuk menghasilkan konstruksi floordeck yang stabil.':
    'KENCANA EcoDeck NT has higher structural stiffness to produce stable floordeck construction.',
  'ecodeck nt kencana memiliki kekakuan struktur lebih tinggi untuk menghasilkan konstruksi floordeck yang stabil':
    'KENCANA EcoDeck NT has higher structural stiffness to produce stable floordeck construction.',
  'profil z presisi menghadirkan aksen bayangan arsitektural yang rapi, tahan korosi, dan membantu mengurangi risiko retak pada area perimeter.':
    'Precision Z-profile presents a neat architectural shadow accent, resists corrosion, and helps reduce the risk of cracking in the perimeter area.',
  'profil z presisi menghadirkan aksen bayangan arsitektural yang rapi, tahan korosi, dan membantu mengurangi risiko retak pada area perimeter':
    'Precision Z-profile presents a neat architectural shadow accent, resists corrosion, and helps reduce the risk of cracking in the perimeter area.',
  'alternatif pengganti cnp baja konvensional dengan lapisan aluminium-seng (hot-dip) 100 g/m².':
    'An alternative replacement for conventional steel CNP with an Aluminium-Zinc (hot-dip) 100 g/m² coating.',
  'alternatif pengganti cnp baja konvensional dengan lapisan aluminium-seng (hot-dip) 100 g/m²':
    'An alternative replacement for conventional steel CNP with an Aluminium-Zinc (hot-dip) 100 g/m² coating.',
  'genteng rocky memadukan genteng metal dengan taburan pasir batu alam berkualitas serta sistem alur kapiler overlapping untuk memberikan perlindungan optimal dari risiko kebocoran.':
    'Rocky Roof Tiles combine metal tiles with quality natural stone chips and an overlapping capillary groove system to provide optimal protection from leaks.',
  'genteng rocky memadukan genteng metal dengan taburan pasir batu alam berkualitas serta sistem alur kapiler overlapping untuk memberikan perlindungan optimal dari risiko kebocoran':
    'Rocky Roof Tiles combine metal tiles with quality natural stone chips and an overlapping capillary groove system to provide optimal protection from leaks.',
  'dengan bobot hanya 1/10 genteng beton, genteng metal klasik kencana cocok untuk hunian di wilayah rawan gempa maupun tanah gambut.':
    'Weighing only 1/10 of concrete tiles, KENCANA Classic Metal Roof Tiles are ideal for homes in earthquake-prone areas and peatlands.',
  'dengan bobot hanya 1/10 genteng beton, genteng metal klasik kencana cocok untuk hunian di wilayah rawan gempa maupun tanah gambut':
    'Weighing only 1/10 of concrete tiles, KENCANA Classic Metal Roof Tiles are ideal for homes in earthquake-prone areas and peatlands.',
  'kf 620 kencana dilengkapi sirip pengaku untuk memperkuat ikatan beton dan mengurangi risiko pergeseran.':
    'KENCANA KF 620 is equipped with stiffener ribs to strengthen concrete bonding and reduce the risk of slippage.',
  'kf 620 kencana dilengkapi sirip pengaku untuk memperkuat ikatan beton dan mengurangi risiko pergeseran':
    'KENCANA KF 620 is equipped with stiffener ribs to strengthen concrete bonding and reduce the risk of slippage.',
  'pipa baja berbentuk kotak dengan lapisan zinc untuk melindungi material dari karat.':
    'Square-shaped steel pipe with zinc coating to protect material from rust.',
  'pipa baja berbentuk kotak dengan lapisan zinc untuk melindungi material dari karat':
    'Square-shaped steel pipe with zinc coating to protect material from rust.',
  'bubble insulation kencana membantu mengurangi panas yang masuk ke dalam bangunan, sehingga ruangan terasa lebih nyaman.':
    'KENCANA Bubble Insulation helps reduce heat entering the building, keeping rooms cooler and more comfortable.',
  'bubble insulation kencana membantu mengurangi panas yang masuk ke dalam bangunan, sehingga ruangan terasa lebih nyaman':
    'KENCANA Bubble Insulation helps reduce heat entering the building, keeping rooms cooler and more comfortable.',
  'berbobot ringan, talang air ini lebih praktis dan mudah dipasang.':
    'Lightweight, this rain gutter is more practical and easy to install.',
  'berbobot ringan, talang air ini lebih praktis dan mudah dipasang':
    'Lightweight, this rain gutter is more practical and easy to install.',

  'pintu baja ringan minimalis dengan ketahanan air maksimal': 'MINIMALIST LIGHTWEIGHT STEEL DOOR WITH MAXIMUM WATER RESISTANCE',
  'finishing berkualitas dengan material terbaik': 'QUALITY FINISH WITH PREMIUM MATERIALS',

  'dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang.': 'Compact modular profile engineered for effortless handling and rapid assembly.',

  'dibuat dari material berkualitas tinggi dengan finishing premium, kencana ceiling adalah pilihan ideal bagi anda yang menginginkan plafon dengan kesan modern': 'Crafted from premium-grade steel with a refined finish, KENCANA Ceiling is the ideal choice for modern interior spaces',
  'dapat dibentuk menjadi berbagai bentuk konstruksi atap': 'Can be fabricated into versatile architectural roof geometries',
  'dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang': 'Compact modular profile engineered for effortless handling and rapid assembly',
  'sistem rangka plafon furing kencana dengan komponen hanger modular dan batang furing zinium g550, menghadirkan struktur gantung plafon yang kokoh, lurus, dan tahan karat.': 'KENCANA furing ceiling grid with modular hangers and Zinium G550 steel members delivers a sturdy, perfectly level, corrosion-resistant suspended framework.',
  'dengan spring clip, anda bisa memasang plastik uv dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.': 'With spring clips, install UV plastic sheets securely and neatly with resilient tension clamping.',
  'hollow baja ringan tahan karat kencana dengan motif rusuk emboss gelombang paten, memberikan kekakuan ekstra agar bidang plafon tetap rata sempurna tanpa melendut.': 'KENCANA rust-resistant lightweight steel hollow with patented embossed ribbing provides exceptional rigidity for a permanently flat, sag-free ceiling grid.',
  'pengganti cnp baja konvensional yang sudah dilapisi aluminium - seng (hot-dip) 100 gram / m2': 'High-performance replacement for conventional CNP, pre-coated with Hot-Dip Aluminium-Zinc 100 g/m²',
  'digunakan untuk penyaringan sederhana pada bangunan serta menambah': 'Applied for architectural screening and directional airflow',
  'metal stud juga dilengkapi dengan lubang sebagai jalur kabel. sehingga akan membuat pemasangan lebih praktis dan efisien waktu': 'Metal Stud features pre-punched service holes for electrical cabling, ensuring practical and time-efficient assembly',
  'lebih mudah dipasang dan lebih cepat dengan sistem klip-lock tanpa baut atau sekrup.': 'Faster, easier installation with a concealed clip-lock system free of piercing screws.',
  'pipa kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan zinc': 'Square structural steel pipe protected by hot-dip zinc galvanized coating',
  'atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (boltless).': 'Roof profile engineered with precision overlapping seams where sheets are secured without fastener penetration (Boltless).',
  'alur pengaman anti bocor serta sistem pengunci overlapping.': 'Anti-leak security capillary groove with interlocking overlap seam.',
  'inovasi profil pada ecotrim pun membuat produk ini tidak mudah penyok.': 'Profile stiffener rib innovations protect Ecotrim from denting during handling.',
  'memiliki profil garis pada bagian tengah sehingga membuat profil atap ini lebih kuat.': 'Center stiffening rib lines significantly reinforce profile rigidity.',
  'kr 5750 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran.': 'KR5 750 is equipped with anti-leak capillary safety grooves to prevent water ingress.',
  'memiliki berat yang ringan, talang air bahan aluminium memudahkan pemasangan': 'Lightweight aluminium gutter facilitates effortless and safe high-elevation installation',
  'u runner presisi tinggi sebagai bantalan atas dan bawah tiang metal stud, menjaga dinding sekat tetap tegak siku 90°, kokoh, dan lurus sempurna.': 'High-precision U-Runner acts as floor and ceiling perimeter track, ensuring partitions stay 90° plumb, sturdy, and true.',
  'didesain dengan lapisan anti karat untuk ketahanan maksimal, tidak mudah korosi meskipun dalam lingkungan lembap.': 'Engineered with anti-corrosion coating for maximum longevity, resilient against damp and humid environments.',
  'sebagai tulangan untuk beton atau yang sering dikenal dengan istilah': 'High-tensile welded wire mesh reinforcement for concrete structural floor slabs',

  'kr 5750 juga dilengkapi dengan alur pengaman yang fungsinya mencegah kebocoran pada pemakaian atap.':
    'KR5 750 is equipped with a precision anti-capillary safety groove that effectively prevents water seepage and leakage in roof applications.',
  'kr 3760 memiliki daya alir air optimal yang cocok untuk bentang atap panjang bangunan komersial.':
    'KR3 760 features optimal water discharge volume, engineered for wide-span commercial and warehouse roofs.',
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
  'cnp baja': 'CNP Steel Channel',
  'ecodeck nt kencana': 'KENCANA Ecodeck NT Floordeck',
  'ecodeck 1000 kencana': 'KENCANA Ecodeck 1000 Floordeck',
  'end stop kencana pelat penutup ujung cor floordeck presisi': 'KENCANA End Stop Precision Floordeck Edge Closure Plate',
  'furing system kencana rangka plafon modular suspensi presisi': 'KENCANA Furing System Precision Modular Suspended Ceiling Framing',
  'spring clip penjepit plastik uv & paranet greenhouse': 'Spring Clip Fastener for Greenhouse UV Film & Shade Netting',
  'hollow plafon kencana rangka batang utama penggantung presisi': 'KENCANA Hollow Framing Precision Main Ceiling Suspension Batten',
  'hollow kencana rangka batang utama penggantung presisi': 'KENCANA Hollow Framing Precision Main Ceiling Suspension Batten',
  'kanalum': 'Kanalum Heavy-Duty C-Channel',
  'kf-620 kencana floordeck bentang lebar beban berat': 'KENCANA KF-620 Heavy-Duty Long-Span Floordeck',
  'kf 620 kencana floordeck bentang lebar beban berat': 'KENCANA KF 620 Heavy-Duty Long-Span Floordeck',
  'sistem kisi jendela baja ringan modern untuk sirkulasi udara & cahaya alami': 'Modern Lightweight Steel Louver System for Natural Ventilation & Sunlight',
  'metal stud kencana rangka tiang dinding partisi presisi': 'KENCANA Metal Stud Precision Partition Wall Framing',
  'keunggulan struktur & desain ecoclip kencana': 'KENCANA Ecoclip Structural & Design Advantages',
  'solusi atap baja ringan terbaik untuk proyek anda': 'Best Lightweight Steel Roofing Solution for Your Projects',
  'kekuatan struktural maksimal baja high tensile g550 berstandar sni': 'Maximum Structural Strength of SNI-Certified High-Tensile G550 Steel',
  'keunggulan struktur & profil kanal c kencana': 'KENCANA C-Channel Structural & Profile Advantages',
  'bangun rangka atap aman & kokoh bersama kencana': 'Build Safe & Sturdy Roof Framing Together with KENCANA',
  'kemewahan estetika modern dengan ketahanan bebas lapuk seumur hidup': 'Modern Aesthetic Luxury with Lifetime Rot-Free Durability',
  'keunggulan desain & durabilitas pintu kencana': 'KENCANA Door Design Excellence & Durability',
  'wujudkan interior impian anda bersama kencana': 'Realize Your Dream Interior with KENCANA',
  'ruangan lebih sejuk alami dengan reflektivitas panas hingga 97%': 'Naturally Cooler Rooms with up to 97% Heat Reflectivity',
  'keunggulan proteksi termal insulasi kencana': 'KENCANA Insulation Thermal Protection Advantages',
  'hemat biaya listrik ac dengan insulasi kencana': 'Save AC Electricity Costs with KENCANA Insulation',
  'solusi konstruksi modern terpercaya dengan standar mutu sni': 'Trusted Modern Construction Solutions with SNI Quality Standards',
  'keunggulan mutu & kualitas kencana': 'KENCANA Quality & Excellence',
  'percayakan solusi bangunan anda pada ahlinya': 'Entrust Your Building Solutions to the Experts',
  'koleksi rangka atap baja ringan': 'Lightweight Steel Roof Truss Collection',
  'koleksi rangka baja berat struktural': 'Heavy Structural Steel Framing Collection',
  'koleksi sistem rangka partisi dinding': 'Wall Partition Framing System Collection',
  'koleksi sistem rangka hollow & plafon': 'Hollow & Ceiling Framing System Collection',
  'koleksi floor decking & pelat lantai komposit': 'Floor Decking & Composite Slab Collection',
  'u runner kencana solusi bantalan rangka dinding fleksibel': 'KENCANA U-Runner Flexible Wall Framing Track Solution',
  'wall angle kencana siku penumpu tepi dinding plafon presisi': 'KENCANA Wall Angle Precision Ceiling Perimeter Support Angle',
  'wire mesh': 'Wire Mesh Steel Reinforcement',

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
  'cnp baja hitam kencana hadir sebagai solusi baja berat berprofil c untuk berbagai kebutuhan konstruksi, dilengkapi lubang trekstang agar pemasangan lebih praktis dan efisien.': 'KENCANA Black Steel CNP is engineered as a heavy-duty C-profile solution for diverse construction needs, factory-punched with sag rod holes for practical, time-efficient assembly.',
  'kencana menghadirkan sistem floordeck dengan teknologi terbaru yang lebih rigid, dirancang untuk menggantikan fungsi bekisting tradisional secara permanen. dirancang sedemikian rupa dengan lebar efektif 1000 mm, membuat plat lantai ini mudah dipasang, hemat waktu kerja, dan memiliki kekuatan penopang yang andal.': 'KENCANA introduces an advanced rigid floordeck system designed to permanently replace traditional timber formwork. Engineered with an effective width of 1000 mm, this decking profile ensures fast installation, labor savings, and dependable structural load capacity.',
  'ecodeck kencana memiliki motif sirip pengaku sebagai connector yang dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah dicor. produk ini dapat mencegah adanya getaran atau pergeseran beton, serta menghemat penggunaan adukan cor beton secara signifikan.': 'KENCANA Ecodeck features embossed rib stiffeners functioning as mechanical shear connectors that lock cast concrete firmly. This design resists vibration and dynamic displacement while substantially reducing wet concrete volume.',
  'end stop kencana hadir sebagai komponen pendukung dek lantai dengan sirip pengaku yang membantu memperkuat ikatan dengan beton setelah pengecoran serta mengurangi risiko getaran dan pergeseran. dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang.': 'KENCANA End Stop serves as a floordeck edge closure component with stiffening ribs that secure cast concrete boundaries, preventing slurry leakage and vibration displacement.',
  'sistem rangka furing kencana adalah solusi rangka plafon modular berbahan baja ringan zinium yang dirancang untuk kepraktisan, kecepatan pemasangan, dan kekuatan optimal. menggunakan sistem suspensi klip (hanger plafon & t-rod) yang fleksibel dan presisi, sistem furing kencana menghasilkan bidang plafon gantung yang rata sempurna dan kokoh.': 'KENCANA Furing Framing System is a modular Zinium lightweight steel ceiling solution engineered for convenience, rapid installation, and optimal structural rigidity. Utilizing a flexible, high-precision clip suspension system (Ceiling Hanger & T-Rod), it produces perfectly level, robust suspended ceiling planes.',
  'spring clip hadir sebagai alat bantu untuk memasang plastik uv atau paranet pada proses pembuatan greenhouse (pembangunan rangkanya). dengan spring clip, anda bisa memasang plastik uv dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.': 'Spring Clip is specifically designed for installing UV film and shade netting onto greenhouse structures. It allows neat, secure, and tensioned clamping without tearing the plastic film.',
  'hollow kencana hadir sebagai solusi rangka plafon baja ringan yang tahan terhadap karat, memiliki ketebalan presisi, serta sambungan yang kuat dan stabil. memiliki profil yang kaku, ketebalan dan ukuran presisi, serta sambungan kuat bebas lendut.': 'KENCANA Hollow Framing provides a rust-resistant lightweight steel ceiling grid with precise thickness, sag-free rigid profiles, and exceptionally stable connections.',
  'berfungsi mencegah perpindahan panas dari area bersuhu tinggi ke area bersuhu lebih rendah, menjaga suhu ruangan tetap stabil dan nyaman sepanjang hari. dibandingkan dengan glass wool yang mulai ditinggalkan, bubble insulation kencana adalah solusi green-earth yang lebih aman, tahan lama, dan ramah lingkungan.': 'Functions to block radiant heat transfer between high and low-temperature spaces, ensuring consistent indoor comfort all day. Compared to hazardous fiberglass wool, KENCANA Bubble Insulation is an eco-friendly, non-toxic Green-Earth solution.',
  'kanalum adalah salah satu pengganti cnp baja konvensional yang sudah dilapisi aluminium - seng (hot-dip) 100 gram / m2, sehingga tahan karat dan tidak perlu pengecatan lagi.': 'Kanalum is an advanced alternative to conventional black CNP, pre-coated with Hot-Dip Aluminium-Zinc 100 g/m² to deliver maintenance-free rust resistance without on-site painting.',
  'dek lantai kencana memiliki motif sirip pengaku sebagai connnector yang dapat memberikan pegangan (gigitan) pada beton jauh lebih kuat dibandingkan produk lainnya apabila sudah dicor. dapat mencegah adanya getaran atau pergeseran beton. dirancang sedemikian rupa dengan lebar tidak sampai setengah meter, membuat atap ini mudah dipasang.': 'KENCANA Floor Deck incorporates embossed stiffener ribs as mechanical connectors providing superior composite grip with cured concrete, effectively eliminating dynamic vibration and slab deflection.',
  'menghadirkan sistem jalusi berbahan baja ringan yang membantu mengoptimalkan sirkulasi udara dan pencahayaan alami untuk menciptakan ruang yang lebih nyaman. desain fungsionalnya memadukan ketahanan dan estetika bangunan.': 'Presents a lightweight steel louver system that optimizes natural airflow and daylighting to create comfortable living environments, combining structural durability with modern architectural aesthetics.',
  'metal stud kencana hadir sebagai solusi rangka dinding baja ringan yang presisi, dilengkapi lubang jalur kabel untuk pemasangan yang lebih praktis dan efisien waktu.': 'KENCANA Metal Stud is a high-precision lightweight steel partition framing solution, pre-punched with service punch-outs for electrical and plumbing conduits to maximize installation speed.',
  'pipa hollow galvanis merupakan pipa berbentuk bulat dan kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan zinc. lapisan zinc tersebut ditujukan untuk melindungi baja dari korosi sehingga penggunaannya lebih awet. selain itu, konstruksi baja yang kuat membuat pipa galvanis tahan banting dan tahan lama.': 'Galvanized Hollow Pipes are square and round structural steel tubes protected by hot-dip zinc coating against corrosion, offering heavy-duty strength, impact resistance, and extended service life.',
  'u runner merupakan solusi rangka dinding baja ringan yang fleksibel untuk dipadukan dengan berbagai produk cladding kencana, termasuk ceiling, maupun material penutup lain seperti papan gypsum, papan semen, dan triplek.': 'U-Runner is a versatile lightweight steel track solution compatible with various KENCANA cladding lines, suspended ceilings, gypsum boards, fiber cement boards, and plywood.',
  'optimalkan desain plafon anda dengan wall angle, solusi rangka pendukung plafon yang dirancang untuk memberikan ketahanan, presisi, dan tampilan akhir yang sempurna. sebagai elemen penting dalam sistem plafon, wall angle berfungsi sebagai sudutan yang menopang dan menyelaraskan pemasangan plafon, memastikan hasil yang kuat dan rapi.': 'Optimize ceiling aesthetics and perimeter alignment with Wall Angle, an essential edge perimeter support framing engineered for rigid leveling, rust resistance, and neat finishes.',
  'kawat baja yang dilas listrik membentuk jaring (wire mesh) wiremesh berfungsi sebagai tulangan untuk beton atau yang sering dikenal dengan istilah': 'Electrically welded high-tensile steel wire mesh (U-50 grade) designed as primary reinforcement for concrete floor slabs, preventing shrinkage cracking and accelerating construction.',

  'airclad hadir sebagai solusi dinding metal ventilasi arsitektural yang dirancang untuk melindungi fasad bangunan dari paparan cuaca tropis ekstrem sekaligus mengoptimalkan sirkulasi udara alami. desain celah ventilasi presisi mencegah air hujan merembes ke dalam struktur dinding utama. diproduksi dari baja lapis zinium anti karat berkualitas prima berstandar sni 4096:2007.':
    'Airclad is an architectural ventilated metal wall system engineered to shield building facades from harsh tropical weathering while optimizing natural airflow. Precision ventilation louvers prevent rainwater from penetrating the primary wall envelope. Fabricated from premium rust-resistant Zinium steel certified to SNI 4096:2007.',
  'atap lengkung kencana adalah solusi arsitektural modern untuk bangunan yang membutuhkan profil atap busur melengkung tanpa sambungan. dibuat dengan teknologi crimping presisi tinggi di pabrik, profil ini mengikuti lekukan kurva desain dengan sempurna, menjaga ketahanan terhadap beban angin dan kebocoran air hujan. sangat cocok untuk kanopi, gelanggang olahraga, dan hanggar.':
    'KENCANA Curved Roof is a modern architectural solution for structures requiring seamless arched roof profiles. Fabricated with high-precision factory crimping technology, it follows curved design contours perfectly while maintaining high wind-load resistance and leak-proof performance. Ideal for canopies, sports arenas, and hangars.',
  'ecosnap hadir sebagai atap snap-lock modern dengan sistem pengikatan tersembunyi yang mengunci kuat tanpa menggunakan sekrup luar. desain standing seam yang ramping dan minimalis memberikan sentuhan visual arsitektur kontemporer yang elegan, cocok untuk hunian premium, villa, dan bangunan komersial yang mengutamakan kerapian fasad dan atap bebas bocor.':
    'Ecosnap is a modern snap-lock standing seam roof with concealed fastening that locks securely without external piercing screws. Its sleek minimalist standing seam profile provides elegant contemporary aesthetics, ideal for premium residences, villas, and commercial buildings demanding clean facades and zero leaks.',
  'dirancang dengan sistem pengikat tersembunyi tanpa baut dan lebar kurang dari 50 cm untuk pemasangan yang lebih praktis, tampilan atap yang rapi, serta membantu mengurangi risiko kebocoran.':
    'Designed with a concealed boltless fastening system and a width under 50 cm for more practical installation, a neat roof appearance, and reduced risk of leakage.',
  'kr 10760 merupakan atap baja ringan berprofil 10 gelombang simetris yang dirancang khusus untuk bangunan industri dan komersial dengan bentangan lebar serta sudut kemiringan landai. dilengkapi alur pengaman anti kebocoran pada overlapping yang menjamin perlindungan optimal dari tampias hujan deras dan angin kencang.':
    'KR10 760 is a 10-wave symmetrical lightweight steel roof profile specifically engineered for commercial and industrial structures with wide spans and gentle slopes. Equipped with capillary anti-leak grooves at overlaps ensuring maximum protection against driving rain and heavy winds.',
  'kr 12930 menghadirkan efisiensi pemasangan terbaik dengan lebar efektif ekstra lebar 930 mm dan 12 gelombang kokoh. mengurangi jumlah sambungan lateral lembaran atap pada bangunan bentang luas, mempercepat waktu pengerjaan proyek, dan menghemat total biaya konstruksi atap pabrik, gudang, dan ruko.':
    'KR12 930 delivers peak assembly efficiency with an extra-wide 930 mm effective coverage and 12 sturdy waves. Minimizes lateral overlap joints across wide spans, accelerates construction speed, and reduces total framing costs for factories, warehouses, and commercial buildings.',
  'kr 9680 hadir dengan profil 9 gelombang rapat yang memberikan kekuatan lentur tinggi dan distribusi aliran pembuangan air hujan yang sangat merata. dilengkapi alur pengaman samping yang rapat untuk memastikan atap bebas dari rembesan air dan tampias pada iklim tropis bercurah hujan tinggi.':
    'KR9 680 features a dense 9-wave profile that provides high bending stiffness and exceptionally uniform rainwater runoff distribution. Equipped with snug side capillary grooves ensuring zero water seepage and wind splash in heavy tropical rains.',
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
  'menghadirkan fleksibilitas desain atap baja ringan untuk bangunan berbentang luas dan kemiringan landai. dilengkapi alur pengaman yang membantu meningkatkan perlindungan terhadap kebocoran serta dapat dibentuk melengkung sesuai kebutuhan desain.':
    'Delivers lightweight steel roof design flexibility for wide-span buildings and low-slope pitches. Equipped with safety capillary grooves that enhance leak protection and can be curved to match architectural design requirements.',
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
  'anti rayap': '100% Termite Proof',
  'tampungan area atap efisien ecospan': 'Ecospan Efficient Roof Drainage Area',
  'sambungan rapat antibocor ecospan': 'Ecospan Watertight Leak-Proof Seam',
  'pengikat kuat dan ketahanan tinggi ecospan': 'Ecospan Heavy Duty Fastening & High Strength',
  'tampungan area atap efisien ecosnap 445 mm kencana': 'Efficient Roof Drainage Area Ecosnap 445 mm Kencana',
  'detail sambungan rapat interlocking ecosnap kencana': 'Interlocking Watertight Seam Detail Ecosnap Kencana',
  'klip pengikat fixing snap ecosnap kencana': 'Ecosnap Fixing Snap Clip Kencana'
}

// 8. Type Application Descriptions
export const TYPE_APPLICATIONS_EN: ProductTextMap = {
  'panjang 6 meter — gording rangka atap bentang 4-6 meter dan dinding partisi industri.': '6 Meter Length — Purlins for 4-6 m spans and industrial partition walls.',
  'panjang 6 meter — gording bentang 6-8 meter untuk gedung sekolah, kanopi parkir, dan ruko industri.': '6 Meter Length — Purlins for 6-8 m spans for schools, carports, and shophouses.',
  'panjang 6 meter — pergudangan bentang besar, hanggar bandara, dan pabrik berbeban berat.': '6 Meter Length — Large-span warehouses, airport hangars, and heavy-duty factories.',
  'panjang custom — paling populer untuk lantai 2 rumah tinggal, ruko 2-3 lantai, dan mezanin toko.': 'Custom Length — Popular for 2-story residences, 2-3 story shophouses, and retail mezzanines.',
  'panjang custom — kekakuan lentur maksimal untuk bentang tumpuan lebih jauh pada bangunan komersial & showroom.': 'Custom Length — Maximum flexural stiffness for longer support spans in commercial buildings & showrooms.',
  'panjang custom — lantai 2 rumah tinggal, ruko 3 lantai, dan mezanin komersial hemat cor beton.': 'Custom Length — Residential 2nd floors, 3-story shophouses, and concrete-saving mezzanines.',
  'panjang custom — gedung bertingkat tinggi, lantai pabrik industri berat, dan area beban bergerak forklift.': 'Custom Length — High-rise buildings, heavy industrial factory floors, and forklift traffic areas.',
  'penutup ujung gelombang pelat bondek ecodeck 1000 pada batas balok tepi beton/baja.': 'Edge closure for Ecodeck 1000 decking profiles along boundary concrete/steel beams.',
  'penutup ujung gelombang pelat floordeck kf-620 bentang lebar beban berat.': 'Edge closure for KF-620 heavy-duty long-span composite floordeck profiles.',
  'penutup ujung gelombang pelat floordeck kf 620 bentang lebar beban berat.': 'Edge closure for KF 620 heavy-duty long-span composite floordeck profiles.',
  'dibuat khusus mengikuti dimensi penampang balok atau tepi cantilever khusus proyek.': 'Custom fabricated to match beam dimensions or project cantilever slab edges.',
  'panjang 4.00 m — rangka plafon gantung rumah tinggal, perumahan, dan kamar tidur.': '4.00 M Length — Suspended ceiling grid for residences, housing, and bedrooms.',
  'panjang 4.00 m — profil kaku untuk area komersial, ruko, gedung kantor, dan koridor luas.': '4.00 M Length — Rigid profile for commercial areas, shophouses, offices, and corridors.',
  'klip suspensi presisi tinggi untuk mengaitkan batang furing ke batang kawat drat t-rod m4.': 'Precision suspension clip connecting furing channels to M4 threaded rod hangers.',
  'panjang 4.00 m — batang pembagi rangka plafon gipsum, kalsiboard, dan triplek hunian tinggal.': '4.00 M Length — Secondary ceiling grid member for gypsum, cement boards, and plywood.',
  'panjang 4.00 m — batang penumpu utama penggantung plafon untuk bentang lebar gedung kantor dan ruko.': '4.00 M Length — Primary ceiling suspension runner for long spans in offices and shophouses.',
  'panjang 4.00 m — rangka ekstra kaku untuk drop ceiling bertingkat, mall, ballroom, dan rumah sakit.': '4.00 M Length — Extra-rigid framing for stepped drop ceilings, malls, ballrooms, and hospitals.',
  'panjang 6 meter — gording rangka atap bentang pendek hingga menengah dan kanopi ruko tanpa cat.': '6 Meter Length — Roof purlins for short to medium spans and shophouse canopies without paint.',
  'panjang 6 meter — gording atap pabrik bentang menengah dan tiang kanopi industri dengan sayap 45 mm lapang.': '6 Meter Length — Factory roof purlins for medium spans and industrial canopies with 45 mm flange.',
  'panjang 6 meter — gording atap bentang lebar pergudangan logistik dan hanggar alat berat berdaya pikul beban maksimal.': '6 Meter Length — Long-span roof purlins for logistics warehouses and heavy equipment hangars.',
  'panjang custom s/d 12 m — lantai 2 rumah tinggal, ruko bertingkat, dan gedung sekolah.': 'Custom Length up to 12 M — Residential 2nd floors, multi-story shophouses, and schools.',
  'panjang custom s/d 12 m — gedung perkantoran, rumah sakit, hotel, dan pusat perbelanjaan.': 'Custom Length up to 12 M — Office buildings, hospitals, hotels, and shopping centers.',
  'panjang custom s/d 12 m — mezanin pabrik industri berat, gudang logistik, dan fasilitas parkir gedung.': 'Custom Length up to 12 M — Heavy industrial mezzanines, logistics warehouses, and parking structures.',
  'panjang 3.00 m — pilihan ekonomis untuk partisi interior ruangan kering, rumah tinggal, dan penyekat non-struktural.': '3.00 M Length — Economical choice for dry interior partitions, residences, and non-structural dividers.',
  'panjang 3.00 m — ketebalan seimbang untuk partisi gedung kantor, ruang pertemuan, dan koridor dengan lalu lintas menengah.': '3.00 M Length — Balanced thickness for office partitions, meeting rooms, and medium-traffic corridors.',
  'panjang 3.00 m — profil ekstra rigid untuk partisi dinding tinggi (high-wall ceiling), rumah sakit, dan peredam akustik dobel gipsum.': '3.00 M Length — Extra-rigid profile for high-wall partitions, hospitals, and double-layer acoustic gypsum.',
  'tiang utama kanopi carport, balok bentang lebar, dan kerangka struktural pemikul beban berat.': 'Primary posts for carport canopies, wide-span beams, and heavy-duty structural frameworks.',
  'bingkai pintu gerbang, tiang pagar dorong, rangka kanopi sekunder, dan struktur utama railing.': 'Gate frames, sliding fence posts, secondary canopy frames, and primary railing structures.',
  'jari-jari pagar minimalis, kisi kanopi, teralis jendela, dan pengisi railing tangga modern.': 'Minimalist fence pickets, canopy louvers, window grilles, and modern stair railing infill.',
  'rangka utama kuda-kuda atap rumah tinggal, ruko, gedung kantor, dan sekolah.': 'Main roof truss framework for residences, shophouses, office buildings, and schools.',
  'kuda-kuda bentang lebar >12 meter, struktur pergudangan, dan kanopi bentang luas.': 'Wide-span roof trusses >12 meters, warehouse structures, and extensive canopies.',
  'pintu kamar tidur, pintu ruang kerja, dan ruang utama keluarga.': 'Bedroom doors, home office doors, and primary family living rooms.',
  'pintu kamar mandi, toilet hotel, dan area servis basah.': 'Bathroom doors, hotel restrooms, and wet service areas.',
  'rumah tinggal, ruko, dan kanopi carport.': 'Residential homes, shophouses, and carport canopies.',
  'pabrik manufaktur, gudang logistik, dan gelanggang olahraga.': 'Manufacturing plants, logistics warehouses, and sports arenas.',
  'bangunan komersial, residensial, dan industri.': 'Commercial, residential, and industrial buildings.',
  'atap bentang lebar, kanopi pabrik, dan bangunan industri sudut kemiringan minimum 1°': 'Wide-span roofs, factory canopies, and industrial structures with min 1° slope',
  'gudang logistik dan pabrik skala besar dengan kecepatan pemasangan dan produktivitas tinggi': 'Logistics warehouses and large-scale factories requiring high assembly speed',
  'hunian modern berkelas, vila kontemporer, resor, kafe pavilion, dan fasad dinding vertikal.': 'Upscale modern residences, contemporary villas, resorts, cafe pavilions, and vertical facades.',
  'atap gedung serbaguna, pabrik, gudang industri menengah, dan kanopi komersial.': 'Multipurpose halls, factories, medium industrial warehouses, and commercial canopies.',
  'proyek bentang ekstra lebar, hangar logistik, dan struktur atap lengkung (crimping curve).': 'Extra-wide span projects, logistics hangars, and crimped curved roof structures.',
  'atap bentang luas pabrik, gedung konvensi, serta dinding pembungkus luar (wall cladding) industri.': 'Extensive factory roofs, convention centers, and industrial exterior wall cladding.',
  'kanopi carport, teras rumah, shelter parkir, atap hunian minimalis modern, dan selasar pertokoan.': 'Carport canopies, home terraces, parking shelters, modern residences, and retail walkways.',
  'atap bangunan peternakan modern, pertanian, hunian tropis klasik, kanopi, dan pagar proyek.': 'Modern livestock farms, agriculture, classic tropical housing, canopies, and site hoardings.',
  'bangunan industri bentang lebar, gudang distribusi, pabrik dengan debit curah hujan ekstrem, dan atap landai.': 'Wide-span industrial plants, distribution hubs, factories with extreme rainfall, and low slopes.',
  'perumahan residensial, pergudangan, ruko, gedung perkantoran, dan proyek infrastruktur pemerintah.': 'Residential housing, warehouses, shophouses, office buildings, and public infrastructure.',
  'panjang 3.00 m — pilihan efisien untuk trek partisi ruangan kering, ruko, dan penyekat non-struktural hunian.': '3.00 M Length — Efficient floor track for dry room partitions, shophouses, and residential dividers.',
  'panjang 3.00 m — ketebalan optimal untuk dinding sekat gedung kantor, perhotelan, dan rumah sakit.': '3.00 M Length — Optimal track thickness for office partitions, hotels, and hospitals.',
  'panjang 3.00 m — profil ekstra rigid untuk partisi dinding tinggi (high ceiling), partisi berbobot berat, dan studio kedap suara.': '3.00 M Length — Extra-rigid track for high-ceiling partitions, heavy wall assemblies, and studios.',
  'panjang 3.00 m — batang penumpu tepi plafon ekonomis untuk rumah tinggal, ruko, dan partisi interior.': '3.00 M Length — Economical ceiling perimeter support for residences, shophouses, and interior trims.',
  'panjang 3.00 m — profil ekstra kaku untuk perimeter plafon berbobot berat, drop ceiling, dan area lobi luas.': '3.00 M Length — Extra-rigid profile for heavy perimeter ceilings, drop ceilings, and large lobbies.',
  'ukuran 2.1×5.4 m — tulangan pelat lantai cor rumah tinggal 2 lantai, ruko bertingkat, dan garasi.': '2.1×5.4 M Sheet — Floor slab reinforcement for 2-story residences, shophouses, and garages.',
  'ukuran 2.1×5.4 m — gedung perkantoran bertingkat, hotel, rumah sakit, dan pelat lantai beban menengah.': '2.1×5.4 M Sheet — Multi-story office buildings, hotels, hospitals, and medium-load slabs.',
  'ukuran 2.1×5.4 m — mezanin pabrik industri berat, jalan beton pergudangan logistik, dan lantai basement.': '2.1×5.4 M Sheet — Heavy industrial factory mezzanines, logistics concrete roads, and basements.',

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
  'nok genteng metal kencana': 'KENCANA Metal Tile Ridge Cap',
  'nok bulat kencana (round ridge)': 'KENCANA Round Ridge Cap',
  'nok bulat kencana': 'KENCANA Round Ridge Cap',
  'nok genteng metal': 'Metal Tile Ridge Cap',
  'drywall screw': 'Drywall Screw',
  'netral': 'Natural Zinium',
  'drilling screw': 'Drilling Screw',
  'fastener resmi': 'Official Fastener',
  'komponen orisinal': 'Original Component',
  'fixing snap ecosnap zinium': 'Ecosnap Zinium Fixing Snap',

  'self drilling screw (sds)': 'Self Drilling Screw (SDS)',
  'self drilling screw (sds) kencana': 'Self Drilling Screw (SDS)',
  'fixing strap': 'Fixing Strap',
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
  'nok cropping': 'Cropping Ridge Cap',
  'nok genteng': 'Metal Tile Ridge Cap',
  'nok bulat': 'Round Ridge Cap',
  'nok standar (segitiga)': 'Standard Triangular Ridge Cap',
  'nok standar segitiga': 'Standard Triangular Ridge Cap',
  'nok standar': 'Standard Triangular Ridge Cap',
  'nok standart': 'Standard Triangular Ridge Cap',
  'nok lengkung': 'Curved Roof Ridge Cap',
  'nok spc': 'SPC Ridge Cap',
  'turbin ventilator': 'Turbine Ventilator',
  'kencana bubble insulation': 'KENCANA Bubble Insulation',
  'sistem talang air zinium': 'Zinium Rainwater Gutter System'
}

export const ACCESSORY_DESCS_EN: ProductTextMap = {
  'warna netral alami zinium kencana': 'Natural Zinium Unpainted Spangle Steel Finish',
  'self drilling screw (sds),juga disebut sekrup tek, mirip dengan sekrup lembaran logam, tetapi dengan ujung ‘model mata bor’ yang mengebor sendiri lubang pilotnya.':
    'Self-drilling screw (SDS), also known as TEK screw, featuring a drill-point tip that creates its own pilot hole in steel framing.',
  'self drilling screw (sds), juga disebut sekrup tek, mirip dengan sekrup lembaran logam, tetapi dengan ujung "model mata bor" yang mengebor sendiri lubang pilotnya.':
    'Self-drilling screw (SDS), also known as TEK screw, featuring a drill-point tip that creates its own pilot hole in steel framing.',
  'sistem penjepitan dari bahan baja "high tensile" (fixing strap) memberikan ketahanan tinggi terhadap kebocoran dan beban angin yang kuat.':
    'High-tensile steel clamping system (Fixing Strap) provides superior resistance against leakage and strong wind loads.',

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
  'pastikan struktur reng baja ringan kencana terpasang dengan jarak presisi 385 mm dari as ke as.':
    'Ensure Kencana lightweight steel battens are installed with precision 385 mm center-to-center spacing.',
  'pemasangan lembaran genteng cakra dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke baris atasnya.':
    'Begin installation of Cakra tile sheets from the bottom-right towards bottom-left, then proceed upwards row by row.',
  'pastikan alur kapiler interlocking menumpang rapat sempurna pada gelombang tumpukan samping.':
    'Ensure interlocking capillary grooves overlap snugly and seamlessly onto the side wave crests.',
  'ikat lembaran genteng pada reng menggunakan baut sds ber-ring epdm pada lekukan dasar gelombang tanpa mengencangkan berlebihan agar karet tidak rusak.':
    'Fasten tile sheets to battens using SDS screws with EPDM washers in the wave valleys without overtightening to preserve the rubber seal.',
  'ikat lembaran genteng pada reng menggunakan baut sds kencana ber-ring epdm pada lekukan dasar gelombang tanpa mengencangkan berlebihan agar karet tidak rusak.':
    'Fasten tile sheets to battens using SDS screws with EPDM washers in the wave valleys without overtightening to preserve the rubber seal.',
  'tutup pertemuan jurai luar dan puncak atap dengan nok genteng kencana serta rekatkan menggunakan flashing tape jika diperlukan.':
    'Cover hips and ridge peaks with Kencana Metal Tile Ridge Caps and seal with flashing tape where necessary.',
  'pastikan struktur reng baja ringan kencana terpasang rata dengan jarak presisi 385 mm dari as ke as.':
    'Ensure Kencana lightweight steel battens are installed level with precision 385 mm center-to-center spacing.',
  'pemasangan lembaran genteng klasik dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke susunan baris di atasnya.':
    'Begin installation of Klasik tile sheets from the bottom-right towards bottom-left, then continue to the upper rows.',
  'pastikan alur kapiler interlocking pada sayap samping menumpang dengan sempurna pada lekukan genteng di sebelahnya.':
    'Ensure the interlocking capillary groove on side laps seats perfectly over the adjacent tile curve.',
  'ikat lembaran genteng pada reng menggunakan sekrup sds ber-ring epdm pada dasar lembah gelombang genteng secara merata.':
    'Fasten tile sheets to battens evenly using SDS screws with EPDM washers placed in the tile wave valleys.',
  'ikat lembaran genteng pada reng menggunakan sekrup sds kencana ber-ring epdm pada dasar lembah gelombang genteng secara merata.':
    'Fasten tile sheets to battens evenly using SDS screws with EPDM washers placed in the tile wave valleys.',
  'pasang nok genteng kencana atau nok bulat pada pertemuan puncak atap dan jurai luar dengan sambungan yang tertutup rapat.':
    'Install Kencana Tile Ridge Caps or Round Ridge Caps on roof peaks and hips with tightly sealed joints.',
  'pastikan konstruksi reng baja ringan kencana sudah terpasang lurus dan presisi dengan jarak as-ke-as 385 mm.':
    'Ensure Kencana lightweight steel battens are installed straight and plumb with 385 mm center-to-center spacing.',
  'pemasangan genteng rocky dimulai dari sisi sudut kanan bawah, kemudian disusun ke arah kiri bawah, dan berlanjut ke baris atasnya.':
    'Begin Rocky tile installation from the bottom-right corner, lay towards bottom-left, and proceed to subsequent upper rows.',
  'rapatkan kuncian alur kapiler pada sayap samping lembaran genteng berpasir untuk mencegah infiltrasi air hujan.':
    'Fasten the capillary groove interlock tightly on the side laps of stone-coated tiles to prevent rainwater infiltration.',
  'kencangkan genteng ke reng menggunakan baut sds ber-ring epdm pada dasar profil gelombang secara merata dan tidak terlalu kencang.':
    'Secure tiles to battens using SDS screws with EPDM washers in the profile valleys evenly without over-torquing.',
  'tutup bubungan nok dan jurai luar dengan nok genteng rocky berpasir kencana agar tercipta perlindungan atap yang rapi dan kedap sempurna.':
    'Enclose ridges and hips using Kencana Stone-Coated Rocky Ridge Caps for a neat and completely watertight roof.',
  'pastikan struktur reng baja ringan kencana sudah terpasang lurus dan kaku dengan jarak as-ke-as 385 mm.':
    'Ensure Kencana lightweight steel battens are installed straight and rigid with 385 mm center-to-center spacing.',
  'pemasangan lembaran genteng tora-tora dimulai dari sudut kanan bawah menuju kiri bawah, kemudian dilanjutkan ke susunan baris atasnya.':
    'Begin installing Tora-Tora tile sheets from the bottom-right corner towards bottom-left, then proceed row by row upwards.',
  'pastikan profil alur kapiler interlocking pada sayap samping menumpang dengan tepat pada gelombang genteng sebelahnya.':
    'Ensure the interlocking capillary profile on side laps seats accurately onto the adjacent tile wave.',
  'ikat genteng pada reng menggunakan baut sds ber-ring epdm pada dasar lembah gelombang genteng secara merata.':
    'Fasten tiles evenly to battens using SDS screws with EPDM washers in the wave valleys.',
  'ikat genteng pada reng menggunakan baut sds kencana ber-ring epdm pada dasar lembah gelombang genteng secara merata.':
    'Fasten tiles evenly to battens using SDS screws with EPDM washers in the wave valleys.',
  'pasang nok genteng kencana pada garis puncak atap dan jurai luar untuk memastikan perlindungan terhadap rembesan air hujan.':
    'Install Kencana Tile Ridge Caps along ridge lines and hips to guarantee protection against rainwater seepage.',
  'mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.':
    'Begin installation from the lower roof edge following the slope towards the ridge peak.',
  'kunci sambungan overlap samping dengan sekrup sds setiap tumpuan gording reng.':
    'Fasten lateral overlap seams with SDS screws at every purlin / batten support.',
  'kunci sambungan overlap samping dengan sekrup sds kencana setiap tumpuan gording reng.':
    'Fasten lateral overlap seams with SDS screws at every purlin / batten support.',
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
    'Verify framing alignment and squareness before fastening screws.',
  'ukur dan tandai jarak penempatan klip fixing strap pada gording sesuai modul 690 mm atau 1000 mm.':
    'Measure and mark fixing strap clip spacing on purlins according to the 690 mm or 1000 mm module.',
  'kencangkan fixing strap ke rangka gording menggunakan drilling screw sds.':
    'Fasten the fixing strap securely to the purlin frame using SDS self-drilling screws.',
  'kaitkan rusuk pertama lembaran ecoclip pada klip hingga terdengar bunyi klik interlocking rapat dan kencang.':
    'Engage the first rib of the Ecoclip sheet onto the clip until a tight, firm interlocking click is heard.',
  'gunakan alat penekan (crimping tool) pada sambungan overlap untuk memastikan penguncian sempurna di sepanjang bentang atap.':
    'Use a crimping tool along the overlap seam to ensure complete locking across the entire roof span.',
  'pasang modul fixing snap pertama pada gording dengan perataan jarak presisi sesuai modul 445 mm menggunakan baut sds.':
    'Mount the first fixing snap module onto the purlin with precision 445 mm module spacing using SDS screws.',
  'posisikan lembaran ecosnap pertama dan tekan sayap gelombang atap ke klip fixing snap hingga terdengar bunyi klik rapat.':
    'Position the first Ecosnap sheet and press the roof rib flange onto the fixing snap clip until it clicks tightly into place.',
  'kaitkan sayap lembaran kedua di atas rusuk sayap pertama hingga sistem snap-lock terkunci seragam dari ujung bubungan ke talang.':
    'Interlock the flange of the second sheet over the rib of the first sheet so the snap-lock system fastens uniformly from ridge to gutter.',
  'periksa kelurusan dan kerapatan sambungan sepanjang garis lembaran untuk menjamin kekedapan air 100% dan estetika optimal.':
    'Inspect seam straightness and tightness along the sheet line to ensure 100% watertightness and optimal aesthetics.'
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

  const lookup = (k: string) =>
    FEATURE_TITLES_EN[k] ||
    FEATURE_DESCS_EN[k] ||
    SPEC_LABELS_EN[k] ||
    SPEC_VALUES_EN[k] ||
    COLOR_NAMES_EN[k] ||
    TECHNICAL_BANNERS_EN[k] ||
    INTRO_HEADINGS_EN[k] ||
    INTRO_DESCRIPTIONS_EN[k] ||
    SHOWCASE_ITEMS_EN[k] ||
    TYPE_APPLICATIONS_EN[k] ||
    ACCESSORY_NAMES_EN[k] ||
    ACCESSORY_DESCS_EN[k] ||
    INSTALLATION_STEPS_EN[k]

  // 1. Direct dictionary matches
  const direct = lookup(lower)
  if (direct) return direct

  // Normalize period / no period
  const withoutDot = lower.replace(/\.+$/, '')
  const withDot = withoutDot + '.'
  if (lookup(withoutDot)) return lookup(withoutDot)
  if (lookup(withDot)) return lookup(withDot)

  // HTML entity decode &amp; -> &
  const normalizedEntities = lower.replace(/&amp;/g, '&')
  if (lookup(normalizedEntities)) return lookup(normalizedEntities)
  if (lookup(normalizedEntities.replace(/\.+$/, ''))) return lookup(normalizedEntities.replace(/\.+$/, ''))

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

  // Sesuai pesanan... -> Custom if ROS
  if (/sesuai\s+pesanan.*ros/i.test(clean)) {
    return 'Custom'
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

  // Panduan & Petunjuk Instalasi variations
  if (/^panduan\s*(&|&amp;|dan)\s*petunjuk\s*instalasi$/i.test(clean)) {
    return 'Installation Guide & Instructions'
  }

  // Video Tutorial: Petunjuk Pemasangan [Product]
  if (/^(video\s+tutorial|tutorial\s+video)?\s*:\s*petunjuk\s+pemasangan\s+(.+)$/i.test(clean)) {
    const item = clean.replace(/^(video\s+tutorial|tutorial\s+video)?\s*:\s*petunjuk\s+pemasangan\s+/i, '').trim()
    const translatedItem = translateProductText(item, locale) || item
    return `Tutorial Video: Installation Instructions for ${translatedItem}`
  }

  // Petunjuk Pemasangan [Product] KENCANA
  if (/^petunjuk\s+pemasangan\s+(.+)\s+kencana$/i.test(clean)) {
    const item = clean.replace(/^petunjuk\s+pemasangan\s+/i, '').replace(/\s+kencana$/i, '').trim()
    const translatedItem = translateProductText(item, locale) || item
    return `How to Install KENCANA ${translatedItem}`
  }

  // Petunjuk Pemasangan [Product] / Panduan Instalasi [Product]
  if (/^(petunjuk\s+pemasangan|panduan\s+instalasi)\s+(.+)$/i.test(clean)) {
    const item = clean.replace(/^(petunjuk\s+pemasangan|panduan\s+instalasi)\s+/i, '').trim()
    const translatedItem = translateProductText(item, locale) || item
    return `${translatedItem} Installation Guide`
  }

  // Warna sesuai pemesanan -> Colors available upon request
  if (/warna sesuai pemesanan/i.test(clean)) {
    return clean.replace(/warna sesuai pemesanan/i, 'Colors available upon request')
  }

  // Custom stone coating footnote
  if (/semua tipe genteng dapat dicustom lapisan pasir batuan alam/i.test(clean)) {
    return clean.replace(/semua tipe genteng dapat dicustom lapisan pasir batuan alam/i, 'All metal tile profiles can be customized with stone coating')
  }

  const output = fallback || text
  if (output && /\d+\s*[x×]\s*\d+\s*,\s*\d+/i.test(output)) {
    return formatSpecValue(output)
  }
  return output
}

/**
 * Formats specification / accessory dimension values to ensure dimension and size lists
 * use the standard pipe delimiter " | " instead of commas "," across all product pages.
 */
export function formatSpecValue(val: string | undefined | null, label?: string): string {
  if (!val) return ''
  let result = String(val)

  // Replace comma between dimensions/sizes like 13×33, 14×36 -> 13×33 | 14×36 or 100x50, 125x50 -> 100x50 | 125x50
  result = result.replace(/(\d+\s*[x×]\s*\d+(?:[a-zA-Z"”/]*))\s*,\s*(?=\d+\s*[x×]\s*\d+)/gi, '$1 | ')

  // If label indicates sizes/dimensions, replace commas between numeric size options
  if (label && /^(ukuran|size|dimensi|dimension|pilihan ukuran|ketebalan|thickness|diameter|panjang|lebar)$/i.test(label.trim())) {
    result = result.replace(/(\d+(?:\s*[x×]\s*\d+)?(?:["”]|mm|cm|m)?)\s*,\s*(?=\d+)/gi, '$1 | ')
  }

  // Handle standalone dimension lists like "10×35, 10×22, 10×16" or "13×33, 14×36, 15×30" even without label
  if (/\d+\s*[x×]\s*\d+\s*,\s*\d+/i.test(result)) {
    result = result.replace(/(\d+\s*[x×]\s*\d+(?:[a-zA-Z"”/]*))\s*,\s*(?=\d+)/gi, '$1 | ')
  }

  return result
}
