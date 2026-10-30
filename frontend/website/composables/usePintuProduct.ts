import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { NavSectionItem } from '~/types/product'

export type PintuCategory = 'ruangan' | 'kamar-mandi'
export type PintuDoorSwing = 'kiri' | 'kanan'

export interface PintuModelItem {
  id: string
  name: string
  category: PintuCategory
  image: string
  sceneImage: string
  sceneRoomName: string
  sceneAtmosphere: string
  finishType: string
  colorName: string
  badge: string
  description: string
  features: string[]
  idealFor: string
  dimensions: string
}

export interface PintuSceneHotspot {
  id: string
  top: string
  left: string
  title: string
  description: string
  tag: string
}

export interface PintuMetric {
  label: string
  value: string
  unit?: string
  description: string
}

export interface PintuAccessoryItem {
  name: string
  subtitle: string
  image: string
  description: string
  specs: { label: string; value: string }[]
}

export interface PintuHighlightItem {
  id: string
  icon: string
  title: string
  metric: string
  description: string
  detail: string
}

export const usePintuProduct = () => {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  // Navigation Sections
  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'overview', label: isEn.value ? 'About Product' : 'Tentang Produk' },
    { id: 'pintu-ruangan', label: isEn.value ? 'Room Doors' : 'Pintu Ruangan' },
    { id: 'pintu-kamar-mandi', label: isEn.value ? 'Bathroom Doors' : 'Pintu Kamar Mandi' },
    { id: 'virtual-tour', label: isEn.value ? 'Virtual Room Tour' : 'Virtual Room Tour' },
    { id: 'keunggulan', label: isEn.value ? 'Steel Advantages' : 'Keunggulan Baja' },
    { id: 'aksesoris', label: isEn.value ? 'Hardware & Frames' : 'Hardware & Kusen' },
    { id: 'kontak', label: isEn.value ? 'Consultation' : 'Konsultasi' }
  ])

  const activeNavSection = ref('overview')

  // Core Engineering Metrics
  const keyMetrics = computed<PintuMetric[]>(() => [
    {
      label: isEn.value ? 'Room Door Dimensions' : 'Pintu Ruangan Dimensi',
      value: isEn.value ? '90 x 210 cm (Thk: 0.55 mm)' : '90 x 210 cm (Tebal: 0.55 mm)',
      description: isEn.value ? 'Modular standard for residential & executive spaces' : 'Standar modular residensial & ruang eksekutif'
    },
    {
      label: isEn.value ? 'Bathroom Door Dimensions' : 'Pintu KM Dimensi',
      value: isEn.value ? '70 x 200 cm (Thk: 0.35 mm)' : '70 x 200 cm (Tebal: 0.35 mm)',
      description: isEn.value ? 'Waterproof standard with louver vents' : 'Standar tahan air dengan opsi kisi ventilasi'
    },
    {
      label: isEn.value ? 'Door Steel Material' : 'Pintu KM Material',
      value: 'Bj. LAS G550',
      description: isEn.value ? 'Aluminium-Zinc alloy coated steel SNI 4096:2007' : 'Baja lapis paduan Al-Zn SNI 4096:2007'
    },
    {
      label: isEn.value ? 'Custom Dimensions' : 'Dimensi Khusus',
      value: isEn.value ? 'Custom' : 'Custom',
      description: isEn.value ? 'Tailored to project opening architectural requirements' : 'Disesuaikan dengan bukaan opening proyek'
    },
  ])

  // 6 Models of Pintu Ruangan
  const roomDoorModels = computed<PintuModelItem[]>(() => [
    {
      id: 'celeste',
      name: 'Celeste',
      category: 'ruangan',
      image: '/assets/pintu/R-Celeste.webp',
      sceneImage: '/assets/pintu/RK-celeste.png',
      sceneRoomName: isEn.value ? 'Modern Industrial Bedroom' : 'Kamar Tidur Modern Industrial',
      sceneAtmosphere: isEn.value
        ? 'Vertical frosted glass strip provides soft lighting paired with contemporary charcoal grey hues.'
        : 'Aksen strip kaca buram vertikal memberikan pencahayaan lembut dengan karakter warna abu arang modern.',
      finishType: 'Anthracite Powder Coating & Frosted Glass',
      colorName: 'Charcoal Grey',
      badge: 'Modern Industrial',
      description: isEn.value
        ? 'Combination of horizontal louvers with side vertical frosted glass strips. Delivers a masculine, elegant aesthetic for modern dwellings.'
        : 'Kombinasi panel louvers horizontal dengan strip aksen kaca buram vertikal di sisi samping. Memberikan kesan maskulin, elegan, dan estetik bagi hunian modern.',
      features: isEn.value ? [
        'Frosted glass strip accent softly diffuses daylight',
        'Scratch-resistant modern charcoal grey coating',
        'High-precision interlocking steel construction',
        'Rubber gasket seals out dust and noise'
      ] : [
        'Aksen strip kaca buram transmisi cahaya lembut',
        'Warna abu-abu arang modern tahan gores',
        'Konstruksi interlocking presisi tinggi',
        'Bantalan karet gasket kedap debu dan suara'
      ],
      idealFor: isEn.value ? 'Modern Bedroom, Apartment, Meeting Room' : 'Pintu Kamar Tidur Modern, Apartemen, Ruang Rapat',
      dimensions: '90 × 210 cm (Custom)'
    },
    {
      id: 'calisto',
      name: 'Calisto',
      category: 'ruangan',
      image: '/assets/pintu/R-Calisto.webp',
      sceneImage: '/assets/pintu/RK-calisto.png',
      sceneRoomName: isEn.value ? 'Minimalist Master Bedroom' : 'Kamar Tidur Utama Minimalis',
      sceneAtmosphere: isEn.value
        ? 'Warm natural Acacia wood grain blends harmoniously with warm-white walls and an ergonomic work station.'
        : 'Nuansa hangat kayu natural Acacia berpadu harmonis dengan dinding warm-white dan area kerja ergonomis.',
      finishType: 'Wood Grain Flush Sublimation',
      colorName: isEn.value ? 'Acacia Wood Cherry' : 'Acacia Wood Cherry',
      badge: isEn.value ? 'Interior Favorite' : 'Favorit Interior',
      description: isEn.value
        ? 'Luxurious interior door design featuring a smooth natural wood grain motif. Blends classic warmth with ZINIUM anti-shrink steel strength.'
        : 'Desain pintu interior mewah dengan permukaan rata bermotif urat kayu alami. Menggabungkan kehangatan kayu klasik dengan kekuatan baja ringan ZINIUM anti susut.',
      features: isEn.value ? [
        'Peel-resistant natural wood grain finish',
        'Solid structure dampens room sounds',
        'Modern SUS304 matte black lever handle',
        'Zero warping: does not bend under extreme weather'
      ] : [
        'Finishing serat kayu alami anti kelupas',
        'Struktur solid peredam suara ruangan',
        'Handle modern lever SUS304 hitam doff',
        'Zero warping: tidak melengkung di cuaca ekstrem'
      ],
      idealFor: isEn.value ? 'Master Bedroom, Private Study, Studio' : 'Kamar Tidur Utama, Ruang Kerja, Studio Pribadi',
      dimensions: '90 × 210 cm (Custom)'
    },
    {
      id: 'cova',
      name: 'Cova',
      category: 'ruangan',
      image: '/assets/pintu/R-Cova.webp',
      sceneImage: '/assets/pintu/RK-cova.png',
      sceneRoomName: isEn.value ? 'Airy Studio & Executive Workspace' : 'Studio & Ruang Kerja Lapang',
      sceneAtmosphere: isEn.value
        ? 'Expansive architectural glass panels maximize natural illumination, delivering an open, spacious vibe.'
        : 'Panel kaca luas arsitektural memaksimalkan pencahayaan antar ruang, menghadirkan estetika terbuka nan luas.',
      finishType: 'Slim Frame Black Anodized & Architectural Glass',
      colorName: isEn.value ? 'Minimalist Matte Black' : 'Hitam Doff Minimalis',
      badge: 'Full Glass Elegance',
      description: isEn.value
        ? 'Slim black steel frame door with full architectural glass panels. Creates an expansive, modern ambiance with maximized illumination.'
        : 'Pintu berbingkai profil baja tipis hitam minimalis dengan panel kaca arsitektural penuh. Menghadirkan kesan lapang, modern, dan memaksimalkan pencahayaan antar ruangan.',
      features: isEn.value ? [
        'Architectural tempered glass panel (transparent / frosted)',
        'High-strength lightweight steel slim frame profile',
        'Opens visual boundaries to enlarge living areas',
        'Ideal for office partitions and living rooms'
      ] : [
        'Panel kaca tempered arsitektural transparan / buram',
        'Profil slim frame baja ringan berkekuatan tinggi',
        'Membuka pandangan ruang menjadi lebih luas',
        'Cocok untuk partisi ruang kantor dan living room'
      ],
      idealFor: isEn.value ? 'Living Room, Office Meeting Room, Interior Balcony' : 'Ruang Keluarga, Ruang Rapat Kantor, Balkon Interior',
      dimensions: '90 × 210 cm (Custom)'
    },
    {
      id: 'esencia',
      name: 'Esencia',
      category: 'ruangan',
      image: '/assets/pintu/R-Esencia.webp',
      sceneImage: '/assets/pintu/RK-esencia.png',
      sceneRoomName: isEn.value ? 'Contemporary Elegant Bedroom' : 'Kamar Tidur Kontemporer Elegan',
      sceneAtmosphere: isEn.value
        ? 'Symmetrical horizontal wood-textured inlays create a luxurious, calming visual rhythm.'
        : 'Tekstur alur kayu horizontal berbingkai simetris menghadirkan ketenangan visual yang mewah.',
      finishType: 'Textured Wood Inlay & Contemporary Stiles',
      colorName: 'Warm Teak Wood',
      badge: isEn.value ? 'Contemporary Architectural' : 'Arsitektural Kontemporer',
      description: isEn.value
        ? 'Features vertical stiles with symmetrical horizontal textured inlays. Exudes warm, upscale luxury characteristic of fine estates.'
        : 'Menampilkan komposisi bingkai tegak (stiles) dengan isian panel bertekstur horizontal yang simetris. Memberikan nuansa mewah nan hangat khas hunian berkelas.',
      features: isEn.value ? [
        'Precision embossed horizontal groove texture',
        'High level impact resistance',
        'Tropical wood brown color durable for decades',
        'Immune to powder termites and decay fungus'
      ] : [
        'Tekstur garis horizontal embos presisi',
        'Ketahanan benturan tingkat tinggi',
        'Warna cokelat kayu tropis awet puluhan tahun',
        'Bebas dari rayap bubuk dan jamur pelapukan'
      ],
      idealFor: isEn.value ? 'Guest Bedroom, Hotel Suite, Executive Office' : 'Kamar Tidur Tamu, Kamar Hotel, Ruang Direksi',
      dimensions: '90 × 210 cm (Custom)'
    },
    {
      id: 'fuerte-ruangan',
      name: 'Fuerte Ruangan',
      category: 'ruangan',
      image: '/assets/pintu/R-Fuerte.webp',
      sceneImage: '/assets/pintu/RK-fuerte.png',
      sceneRoomName: isEn.value ? 'Clean Scandinavian Bedroom' : 'Kamar Tidur Skandinavia Bersih',
      sceneAtmosphere: isEn.value
        ? 'Bright white tone with full horizontal relief creates a crisp, clean, and spacious room appearance.'
        : 'Warna putih cerah dengan tekstur relief horizontal menciptakan kesan ruangan yang lebih lapang, bersih, dan terang.',
      finishType: 'Monochrome Relief Powder Coating',
      colorName: 'Pure White Minimalist',
      badge: 'Scandinavian Clean',
      description: isEn.value
        ? 'Pristine white door panel with full horizontal embossed reliefs, offering crisp lines for Scandinavian or modern minimalist decors.'
        : 'Panel pintu putih bersih dengan tekstur relief horizontal penuh yang memberikan aksen garis tegas dan bersih untuk interior bertema Skandinavia atau minimalis modern.',
      features: isEn.value ? [
        'Clean white surface is fade-resistant and easy to wipe',
        'High-precision dimensioned horizontal relief',
        'Acoustic rubber seal dampens impact noise',
        'Resistant to daily scuffs and impacts'
      ] : [
        'Permukaan putih bersih anti kusam dan mudah dibersihkan',
        'Relief horizontal berdimensi presisi tinggi',
        'Karet seal peredam suara benturan',
        'Tahan goresan dan benturan harian'
      ],
      idealFor: isEn.value ? 'Kids Room, Study Room, Interior Corridor' : 'Kamar Anak, Ruang Belajar, Koridor Interior',
      dimensions: '90 × 210 cm (Custom)'
    },
    {
      id: 'sentinel',
      name: 'Sentinel',
      category: 'ruangan',
      image: '/assets/pintu/R-Sentinel.webp',
      sceneImage: '/assets/pintu/RK-sentinel.png',
      sceneRoomName: isEn.value ? 'Executive Private Bedroom' : 'Kamar Tidur Privat Eksekutif',
      sceneAtmosphere: isEn.value
        ? 'Solid steel core in Zinc Metal Anthracite with vertical frosted glass inlay for absolute privacy.'
        : 'Kekuatan baja padat bernuansa Zinc Metal Anthracite dengan aksen kaca buram vertikal untuk privasi paripurna.',
      finishType: 'Solid Anthracite Panel with Light Inlay',
      colorName: 'Zinc Metal Anthracite',
      badge: 'Executive Modern',
      description: isEn.value
        ? 'Solid dark grey door with a stately presence and proportional vertical frosted glass slot. Representative interior door for executive suites.'
        : 'Pintu solid berwarna abu-abu gelap berwibawa dengan sisipan vertikal kaca buram yang proporsional. Solusi pintu interior representatif untuk ruangan privat dan eksekutif.',
      features: isEn.value ? [
        'Sturdy solid panel with 203 GPa modulus of elasticity',
        'Glass strip accent maintains 100% visual privacy',
        'High-security precision computer key cylinder',
        'Fire-retardant metal core prevents flame spread'
      ] : [
        'Panel solid kokoh dengan modulus elastisitas 203 GPa',
        'Aksen strip kaca memberikan privasi 100%',
        'Sistem kunci komputer presisi keamanan tinggi',
        'Tidak merambatkan api (Fire-retardant metal core)'
      ],
      idealFor: isEn.value ? 'Executive Office, Private Study, Master Bedroom' : 'Ruang Kantor, Ruang Kerja Eksekutif, Kamar Tidur',
      dimensions: '90 × 210 cm (Custom)'
    }
  ])

  // 6 Models of Pintu Kamar Mandi
  const bathroomDoorModels = computed<PintuModelItem[]>(() => [
    {
      id: 'fuerte-km',
      name: 'Fuerte Kamar Mandi',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Fuerte.webp',
      sceneImage: '/assets/pintu/KMI-fuerte.png',
      sceneRoomName: isEn.value ? '360° Air Circulation Bathroom' : 'Kamar Mandi Sirkulasi 360°',
      sceneAtmosphere: isEn.value
        ? 'Full louver ventilation keeps bathrooms permanently dry, cool, odor-free, and mold-free.'
        : 'Ventilasi jalusi louver penuh menjaga kamar mandi selalu kering, sejuk, bebas jamur dan bau lembap.',
      finishType: 'Full Louver Ventilation System',
      colorName: 'Clean White',
      badge: isEn.value ? 'Maximum Ventilation' : 'Ventilasi Maksimal',
      description: isEn.value
        ? 'Features full-length louver ventilation slats from top to bottom. Best pick for bathrooms with limited airflow or high moisture levels.'
        : 'Menghadirkan kisi-kisi jalusi louver penuh dari atas hingga bawah pintu. Pilihan terbaik untuk kamar mandi dengan sirkulasi udara terbatas atau area basah berkelembapan tinggi.',
      features: isEn.value ? [
        '360-degree air circulation prevents stuffiness and odors',
        'Sturdy interlocking slats without transparent gaps',
        'Water splashes shed immediately without seeping',
        '100% inorganic metal core repels termites'
      ] : [
        'Sirkulasi udara 360 derajat bebas pengap dan bau',
        'Bilah kisi interlocking kokoh dan rapat tanpa celah tembus',
        'Air cipratan langsung mengalir turun tanpa meresap',
        'Material 100% logam anorganik anti rayap'
      ],
      idealFor: isEn.value ? 'Wet Bathroom, Laundry Area, Public Restroom' : 'Kamar Mandi Basah, Area Laundry, Toilet Umum',
      dimensions: '70 × 200 cm (Custom)'
    },
    {
      id: 'brisa',
      name: 'Brisa',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Brisa.webp',
      sceneImage: '/assets/pintu/KMI-brisa.png',
      sceneRoomName: isEn.value ? 'Modern Residential Bathroom' : 'Kamar Mandi Residensial Modern',
      sceneAtmosphere: isEn.value
        ? 'Optimal airflow through dual louver slats paired with privacy vertical frosted glass strip.'
        : 'Sirkulasi udara optimal melalui kisi jalusi louver ganda dipadu privasi strip kaca buram vertikal.',
      finishType: 'Powder Coating Warm Cream with Frosted Glass',
      colorName: 'Warm Cream White',
      badge: isEn.value ? 'Airflow & Daylight' : 'Sirkulasi & Cahaya',
      description: isEn.value
        ? 'Warm bathroom door with a vertical frosted glass strip on the left for natural illumination and dual louver slats for odor-free circulation.'
        : 'Pintu kamar mandi bernuansa hangat dengan strip kaca buram vertikal di sisi kiri untuk pencahayaan alami dan kisi jalusi louver ganda untuk sirkulasi udara bebas pengap.',
      features: isEn.value ? [
        'Louver ventilation slats maintain balanced humidity',
        'Frosted glass panel transmits light without line of sight',
        '100% constant water-splash proof for a lifetime',
        'Immune to moss, black mold, and rot'
      ] : [
        'Kisi ventilasi louver menjaga kelembapan seimbang',
        'Panel kaca buram meneruskan cahaya tanpa tembus pandang',
        '100% tahan cipratan air konstan seumur hidup',
        'Kebal dari lumut, jamur hitam, dan pembusukan'
      ],
      idealFor: isEn.value ? 'Master Bathroom, Residential Toilet, Guest Bath' : 'Kamar Mandi Utama, Toilet Residensial, Master Bathroom',
      dimensions: '70 × 200 cm (Custom)'
    },
    {
      id: 'frosta',
      name: 'Frosta',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Frosta.webp',
      sceneImage: '/assets/pintu/KMI-frosta.png',
      sceneRoomName: isEn.value ? 'Bright Minimalist Bathroom' : 'Kamar Mandi Minimalis Terang',
      sceneAtmosphere: isEn.value
        ? 'Maximized natural daylighting from upper frosted glass panel paired with lower airflow louvers.'
        : 'Penerangan alami maksimal dari panel kaca buram atas dipadu kisi ventilasi bawah untuk area basah segar.',
      finishType: 'Bright White Coating with Upper Frosted Glass',
      colorName: 'Bright White',
      badge: isEn.value ? 'Top Favorite Choice' : 'Pilihan Terfavorit',
      description: isEn.value
        ? 'Most popular modern bathroom door design. Broad upper frosted glass panel delivers abundant daylight, paired with bottom airflow louvers.'
        : 'Desain paling populer untuk kamar mandi modern. Panel kaca buram berukuran luas di bagian atas memberikan penerangan alami maksimal, dipadukan louver ventilasi di bagian bawah.',
      features: isEn.value ? [
        'Upper frosted glass panel maximizes daytime brightness',
        'Lower louver circulates fresh air to prevent damp odors',
        'ZINIUM G550 steel will not decompose when exposed to soap',
        'Precision interlocking frame installs easily on tiled walls'
      ] : [
        'Panel kaca buram atas memaksimalkan cahaya siang hari',
        'Louver bawah mengalirkan udara segar mencegah bau lembap',
        'Baja ZINIUM G550 tidak akan lapuk terkena air sabun',
        'Kusen presisi interlocking mudah dipasang pada dinding keramik'
      ],
      idealFor: isEn.value ? 'Residential Bathroom, Powder Room, Villa & Homestay' : 'Kamar Mandi Hunian, Toilet Tamu, Villa & Homestay',
      dimensions: '70 × 200 cm (Custom)'
    },
    {
      id: 'fuerte-2',
      name: 'Fuerte 2 (Panel Alur)',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Fuerte-2.webp',
      sceneImage: '/assets/pintu/KMI-fuerte2.png',
      sceneRoomName: isEn.value ? 'Private Elegant Bathroom' : 'Kamar Mandi Privat Elegan',
      sceneAtmosphere: isEn.value
        ? 'Solid vertical groove panel provides total privacy without sightlines and absolute corrosion resistance.'
        : 'Panel solid alur vertikal memberi privasi total tanpa celah pandang dengan ketahanan karat absolut.',
      finishType: 'Vertical Grooved Full Panel',
      colorName: 'Soft Almond Cream',
      badge: isEn.value ? 'Full Privacy' : 'Privasi Penuh',
      description: isEn.value
        ? 'Solid glass-free bathroom door with elegant vertical grooves. Delivers 100% total privacy while maintaining superior lightweight steel water resistance.'
        : 'Pintu kamar mandi solid tanpa kaca dengan profil alur garis vertikal yang elegan. Memberikan privasi total 100% dengan tetap menjaga ketahanan air superior baja ringan.',
      features: isEn.value ? [
        'Total visual privacy with no glass panels',
        'Rigid vertical profile adds door leaf stiffness',
        'Resistant to hot shower steam and water spray',
        'Effortless cleaning with a quick damp cloth wipe'
      ] : [
        'Privasi total tanpa bidang kaca',
        'Alur profil vertikal kokoh menambah rigiditas daun pintu',
        'Tahan semprotan shower dan uap air panas',
        'Pembersihan sangat mudah cukup dilap kain basah'
      ],
      idealFor: isEn.value ? 'Private Bathroom, Dry Toilet, Rinse Cabin' : 'Kamar Mandi Privat, Toilet Kering, Kamar Bilas',
      dimensions: '70 × 200 cm (Custom)'
    },
    {
      id: 'serra',
      name: 'Serra',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Serra.webp',
      sceneImage: '/assets/pintu/KMI-serra.png',
      sceneRoomName: isEn.value ? 'Clean Symmetrical Bathroom' : 'Kamar Mandi Simetris Bersih',
      sceneAtmosphere: isEn.value
        ? 'Dual independent upper and lower ventilation zones quickly expel hot steam after bathing.'
        : 'Dua zona ventilasi independen atas dan bawah mempercepat sirkulasi uap air panas setelah mandi.',
      finishType: 'Dual Section Louver Clean White',
      colorName: 'Pure White',
      badge: 'Dual Louver Symmetrical',
      description: isEn.value
        ? 'Features two symmetrical upper and lower louver compartments. Maximizes fresh air intake at the top and moisture venting at the base.'
        : 'Mengusung dua kompartemen kisi jalusi louver yang simetris atas dan bawah. Memaksimalkan pertukaran udara segar di bagian atas dan pembuangan uap air di bagian bawah.',
      features: isEn.value ? [
        'Two independent upper and lower ventilation zones',
        'Proportional modern minimalist design',
        'Salt and water corrosion proof with specialized coating',
        'Whisper quiet even in strong drafts'
      ] : [
        'Dua zona ventilasi independen atas dan bawah',
        'Desain proporsional modern minimalis',
        'Tahan karat garam dan air dengan coating khusus',
        'Tidak berisik saat terhembus angin'
      ],
      idealFor: isEn.value ? 'Utility Bathroom, Office Restroom, Modern Boarding House' : 'Kamar Mandi Servis, Toilet Umum Kantor, Kost Modern',
      dimensions: '70 × 200 cm (Custom)'
    },
    {
      id: 'velva',
      name: 'Velva',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Velva.webp',
      sceneImage: '/assets/pintu/KMI-velva.png',
      sceneRoomName: isEn.value ? 'Contemporary Zen Bathroom' : 'Kamar Mandi Zen Kontemporer',
      sceneAtmosphere: isEn.value
        ? 'Dual vertical groove panels separated by a central rail convey a sturdy, orderly, and calming feel.'
        : 'Dua bidang panel alur vertikal berpalang tengah memberikan kesan kokoh, rapi, dan estetis.',
      finishType: 'Dual Section Vertical Grooves',
      colorName: 'Warm Ivory',
      badge: isEn.value ? 'Contemporary Classic' : 'Klasik Kontemporer',
      description: isEn.value
        ? 'Features dual vertical grooved panels separated by a central balancing rail. Clean, sturdy character reminiscent of modern Japanese architectural doors.'
        : 'Menampilkan dua bidang panel alur vertikal yang dipisahkan palang horizontal penyeimbang di tengah. Tampilan bersih, kokoh, dan berkarakter khas pintu arsitektur Jepang modern.',
      features: isEn.value ? [
        'Sturdy, dimensioned dual panel construction',
        'High rigidity resists denting from everyday knocks',
        'Eco-friendly material 100% recyclable',
        'Ideal aesthetic pick for zen-themed bathrooms'
      ] : [
        'Desain panel ganda kokoh dan berdimensi',
        'Kekakuan tinggi tidak mudah penyok terkena benturan',
        'Bahan ramah lingkungan 100% dapat didaur ulang',
        'Pilihan ideal untuk kamar mandi bernuansa zen'
      ],
      idealFor: isEn.value ? 'Minimalist Home Bath, Boutique Hotel, Cafe Restroom' : 'Kamar Mandi Hunian Minimalis, Hotel Butik, Cafe & Resto',
      dimensions: '70 × 200 cm (Custom)'
    }
  ])

  // 4 Engineering Highlights
  const engineeringHighlights = computed<PintuHighlightItem[]>(() => [
    {
      id: 'stiffness',
      icon: 'ShieldCheck',
      title: isEn.value ? 'Highest Structural Rigidity (203 GPa)' : 'Kekakuan Struktural Tertinggi (203 GPa)',
      metric: '203 GPa vs 2.7 GPa (PVC)',
      description: isEn.value
        ? 'ZINIUM steel has a modulus of elasticity of 203 GPa, making it 70 times stiffer than conventional PVC/UPVC doors. Leaves never sag, warp, or scrape floors.'
        : 'Baja ZINIUM memiliki modulus elastisitas 203 GPa, menjadikannya 70 kali lebih kaku dibanding pintu PVC/UPVC konvensional. Daun pintu dijamin tidak akan lendut, turun, atau menggesek lantai sepanjang masa pakai.',
      detail: isEn.value ? 'Stiff, high-precision interlocking structural frame' : 'Struktur rangka interlocking yang kaku dan presisi'
    },
    {
      id: 'waterproof',
      icon: 'Droplets',
      title: isEn.value ? '100% Waterproof & Zero Corrosion' : '100% Tahan Air & Bebas Korosi',
      metric: isEn.value ? 'Al-Zn Alloy Coated Steel' : 'Baja Lapis Paduan Al-Zn',
      description: isEn.value
        ? 'Alloy coating of 55% Aluminium, 43.5% Zinc, and 1.5% Silicon provides dual cathodic protection against high humidity, splashes, and detergents.'
        : 'Lapisan paduan Aluminium (55%), Seng (43.5%), dan Silikon (1.5%) memberikan perlindungan katodik ganda terhadap kelembapan tinggi, cipratan air harian, dan zat pembersih kamar mandi.',
      detail: isEn.value ? 'Non-porous, rot-free, and antimicrobial' : 'Tidak keropos, tidak membusuk, dan anti jamur'
    },
    {
      id: 'termite',
      icon: 'ShieldAlert',
      title: isEn.value ? 'Immune to Termites & Rot' : 'Kebal Serangan Rayap & Anti Lapuk',
      metric: '100% Inorganik Metal Core',
      description: isEn.value
        ? 'Eliminates the principal vulnerability of wood doors in tropical climates. Contains zero cellulose, repelling 100% of termites without anti-termite chemicals.'
        : 'Mengeliminasi ancaman utama pintu kayu alami di iklim tropis. Material baja ringan tidak mengandung selulosa sehingga kebal 100% dari rayap tanah maupun rayap kayu kering tanpa perlu bahan kimia antirayap.',
      detail: isEn.value ? 'Permanent solution without door replacement costs' : 'Solusi permanen bebas biaya penggantian pintu'
    },
    {
      id: 'acoustic',
      icon: 'VolumeX',
      title: isEn.value ? 'Sound Damping & Zero Warping' : 'Peredam Suara & Zero Warping',
      metric: 'EPDM Rubber Weatherstrip',
      description: isEn.value
        ? 'Fitted with acoustic rubber perimeter gaskets around the frame to suppress inter-room noise and soften door closing impacts. Stays dimensionally stable in heat.'
        : 'Dilengkapi karet peredam suara di sekeliling bingkai kusen untuk meminimalisir kebisingan antar ruangan serta meredam benturan saat menutup pintu. Dimensi stabil tidak memuai saat cuaca panas.',
      detail: isEn.value ? 'Optimal acoustic comfort for bedrooms and workspaces' : 'Kenyamanan akustik optimal untuk ruang tidur dan kerja'
    }
  ])

  // Accessories & Hardware
  const accessories = computed<PintuAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'ZINIUM Lightweight Steel Door Frame' : 'Kusen Pintu Baja Ringan ZINIUM',
      subtitle: isEn.value ? 'Precision Structural Support Frame' : 'Rangka Penopang Struktural Presisi',
      image: '/assets/img/produk-hollow-aksesoris.png',
      description: isEn.value
        ? 'Architectural frame made of BjLAS ZINIUM G550 factory-formed with high precision. Resists wet mortar without warping or corrosion risks.'
        : 'Kusen arsitektural berbahan BjLAS ZINIUM G550 yang dicetak presisi secara pabrikasi. Tahan terhadap semen basah dan plesteran dinding bata tanpa risiko korosi atau melengkung.',
      specs: [
        { label: 'Material', value: 'Baja ZINIUM G550 SNI 4096:2007' },
        { label: isEn.value ? 'Frame Thickness' : 'Ketebalan Rangka', value: isEn.value ? 'KENCANA Modular Precision' : 'Presisi Modular KENCANA' },
        { label: isEn.value ? 'Lock System' : 'Sistem Kunci', value: 'Interlocking Modular Profile' },
        { label: isEn.value ? 'Compatibility' : 'Kompatibilitas', value: isEn.value ? 'Brick, Lightweight Block & Drywall' : 'Dinding Bata, Bata Ringan & Drywall' }
      ]
    },
    {
      name: isEn.value ? 'SUS304 Stainless Architectural Handle' : 'Handle Arsitektural Stainless SUS304',
      subtitle: isEn.value ? 'Ergonomic Anti-Rust Door Handle' : 'Gagang Pintu Ergonomis Anti Karat',
      image: '/assets/img/color/zincmetal.png',
      description: isEn.value
        ? 'Lever door handle crafted from architectural grade SUS304 stainless steel. Resists extreme bathroom moisture and hand sweat without tarnishing.'
        : 'Handle pintu lever berbahan Stainless Steel SUS304 kelas arsitektural. Tahan terhadap kelembapan ekstrem kamar mandi, keringat tangan, dan zat kimia tanpa pudar atau berkarat.',
      specs: [
        { label: isEn.value ? 'Metal Grade' : 'Grade Logam', value: 'Stainless Steel SUS304' },
        { label: isEn.value ? 'Corrosion Resistance' : 'Ketahanan Karat', value: isEn.value ? 'High (Anti-Corrosive)' : 'Tingkat Tinggi (Anti-Corrosive)' },
        { label: isEn.value ? 'Mechanism' : 'Desain Mekanisme', value: 'Modern Lever Ergonomic Smooth' },
        { label: isEn.value ? 'Finishes' : 'Pilihan Warna', value: 'Matte Black / Satin Brushed Chrome' }
      ]
    },
    {
      name: isEn.value ? 'Heavy-Duty Ball Bearing Hinges' : 'Engsel Heavy-Duty Ball Bearing',
      subtitle: isEn.value ? 'Smooth & Silent Swing System' : 'Sistem Ayunan Putar Halus & Senyap',
      image: '/assets/pintu/km-classic/Group-48096474.png',
      description: isEn.value
        ? 'Stainless steel hinges with precision ball bearings. Smoothly holds door weight for decades without sagging or squeaking.'
        : 'Engsel baja anti karat dengan bantalan ball-bearing presisi. Mampu menopang bobot pintu secara stabil puluhan tahun tanpa kendur, seret, maupun menimbulkan bunyi berderit.',
      specs: [
        { label: isEn.value ? 'Mechanism' : 'Mekanisme', value: 'High-Precision Ball Bearing' },
        { label: 'Material', value: isEn.value ? 'Load-Bearing Stainless Steel' : 'Baja Stainless Steel Tahan Beban' },
        { label: isEn.value ? 'Capacity' : 'Kapasitas', value: isEn.value ? 'Matched to Door Leaf Weight' : 'Disesuaikan dengan Berat Daun Pintu' },
        { label: isEn.value ? 'Durability' : 'Ketahanan Putar', value: '> 100.000 Cycles' }
      ]
    },
    {
      name: isEn.value ? 'Precision Lockcase & Cylinder' : 'Lockcase & Silinder Kunci Presisi',
      subtitle: isEn.value ? 'High Security Mechanism' : 'Keamanan Tingkat Tinggi',
      image: '/assets/img/color/Group-48096290-1.png',
      description: isEn.value
        ? 'Solid brass cylinder mechanism with computer-key security. Delivers smooth latch operation and anti-pick protection.'
        : 'Mekanisme silinder berbahan kuningan padat dengan sistem anak kunci komputer berpresisi tinggi. Memberikan keamanan maksimal, putaran grendel halus, dan anti-macet.',
      specs: [
        { label: isEn.value ? 'Cylinder Core' : 'Inti Silinder', value: 'Solid Brass Core' },
        { label: isEn.value ? 'Key Type' : 'Tipe Kunci', value: 'Computer Key Precision System' },
        { label: isEn.value ? 'Features' : 'Fitur', value: 'Anti-Pick & Smooth Operation' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Room & Bedroom Doors' : 'Pintu Ruangan & Kamar Tidur' }
      ]
    },
    {
      name: isEn.value ? 'EPDM Rubber Weatherstrip Gasket Seal' : 'Rubber Weatherstrip Gasket Seal',
      subtitle: isEn.value ? 'Acoustic Damping & Weather Seal' : 'Peredam Benturan & Kedap Akustik',
      image: '/assets/img/color/hitam.png',
      description: isEn.value
        ? 'Elastic EPDM gasket mounted in the frame channel. Seals air gaps on closure, muffles slamming, blocks dust, and prevents water seepage.'
        : 'Karet gasket EPDM elastis dipasang di alur kusen. Menutup celah udara saat pintu tertutup rapat, meredam suara hentakan, menahan debu, serta mencegah rembesan air ke luar.',
      specs: [
        { label: isEn.value ? 'Base Material' : 'Material Dasar', value: 'High-Grade EPDM Synthetic Rubber' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Acoustic Damping & Dust/Water Barrier' : 'Peredam Akustik & Penahan Debu/Air' },
        { label: isEn.value ? 'Elasticity' : 'Elastisitas', value: isEn.value ? 'Heat-Resistant & Non-Hardening' : 'Tahan Panas & Tidak Mengeras' },
        { label: isEn.value ? 'Placement' : 'Penempatan', value: isEn.value ? 'Door Frame Perimeter Channel' : 'Keliling Alur Kusen Pintu' }
      ]
    }
  ])

  // State
  const activeRoomModelId = ref('celeste')
  const activeBathroomModelId = ref('fuerte-km')
  const activeDoorSwing = ref<PintuDoorSwing>('kanan')
  const isTechnicalDrawingOpen = ref(false)
  const currentModalImage = ref('/assets/pintu/spekpinturk.png')

  const activeRoomModel = computed<PintuModelItem>(() => {
    return roomDoorModels.value.find((m) => m.id === activeRoomModelId.value) || roomDoorModels.value[0]
  })

  const activeBathroomModel = computed<PintuModelItem>(() => {
    return bathroomDoorModels.value.find((m) => m.id === activeBathroomModelId.value) || bathroomDoorModels.value[0]
  })

  const currentModalTitle = computed(() => {
    return isEn.value
      ? 'Technical Drawing & Specs: KENCANA Doors'
      : 'Gambar Teknis & Detail Spesifikasi Pintu KENCANA'
  })

  // Virtual Tour State
  const activeTourCategory = ref<PintuCategory>('ruangan')
  const activeTourModelId = ref<string>('celeste')
  const isTourHotspotsVisible = ref(true)
  const activeHotspot = ref<PintuSceneHotspot | null>(null)

  const activeTourModel = computed<PintuModelItem>(() => {
    if (activeTourCategory.value === 'ruangan') {
      return roomDoorModels.value.find((m) => m.id === activeTourModelId.value) || roomDoorModels.value[0]
    }
    return bathroomDoorModels.value.find((m) => m.id === activeTourModelId.value) || bathroomDoorModels.value[0]
  })

  // In-Situ Architectural Hotspots
  const roomHotspots = computed<PintuSceneHotspot[]>(() => [
    {
      id: 'r-handle',
      top: '47%',
      left: '34%',
      title: isEn.value ? 'SUS304 Matte Black Lever Handle' : 'Handle Lever SUS304 Hitam Doff',
      description: isEn.value
        ? 'Architectural grade SUS304 stainless steel handle with smooth latch turn and anti-pick computer key cylinder.'
        : 'Gagang pintu arsitektural Stainless Steel SUS304 tahan korosi dengan mekanisme putaran halus dan silinder kunci komputer anti-pick.',
      tag: isEn.value ? 'Precision Hardware' : 'Hardware Presisi'
    },
    {
      id: 'r-panel',
      top: '28%',
      left: '50%',
      title: isEn.value ? 'ZINIUM Anti-Warp Lightweight Steel Panel' : 'Panel Baja Ringan ZINIUM Anti Susut',
      description: isEn.value
        ? 'High tensile G550 steel core with 203 GPa modulus of elasticity with natural wood grain sublimation. Never warps with AC temperature changes.'
        : 'Inti baja mutu tinggi G550 modulus elastisitas 203 GPa dengan sublimasi serat kayu alami. Tidak akan melengkung atau menyusut akibat AC atau perubahan cuaca.',
      tag: isEn.value ? 'Structural Core' : 'Inti Struktural'
    },
    {
      id: 'r-frame',
      top: '12%',
      left: '27%',
      title: isEn.value ? 'KENCANA Modular Frame & EPDM Rubber' : 'Kusen Modular KENCANA & Karet EPDM',
      description: isEn.value
        ? 'Precision factory interlocking frame equipped with acoustic rubber gaskets for enhanced bedroom privacy.'
        : 'Kusen presisi interlocking pabrikasi dilengkapi karet gasket kedap suara untuk kenyamanan privasi kamar tidur.',
      tag: isEn.value ? 'Sealed Frame' : 'Kusen Kedap'
    }
  ])

  const bathroomHotspots = computed<PintuSceneHotspot[]>(() => [
    {
      id: 'km-handle',
      top: '44%',
      left: '67%',
      title: isEn.value ? 'Moisture-Resistant Architectural Handle' : 'Handle Arsitektural Tahan Lembap',
      description: isEn.value
        ? 'SUS304 stainless steel withstands hot steam and soap chemicals without tarnishing or corroding.'
        : 'Stainless Steel SUS304 tahan semprotan air, uap panas mandi, serta zat kimia sabun tanpa risiko pudar atau timbul karat.',
      tag: isEn.value ? 'Anti-Corrosion Hardware' : 'Hardware Anti Karat'
    },
    {
      id: 'km-vent',
      top: '22%',
      left: '50%',
      title: isEn.value ? 'Integrated Daylight & Ventilation Panel' : 'Panel Cahaya & Ventilasi Terintegrasi',
      description: isEn.value
        ? 'Natural daylight transmission without compromising privacy, paired with active airflow preventing stuffy bathrooms.'
        : 'Transmisi pencahayaan alami tanpa mengorbankan privasi, dipadukan sirkulasi udara aktif mencegah ruang mandi pengap.',
      tag: isEn.value ? 'Healthy Circulation' : 'Sirkulasi Sehat'
    },
    {
      id: 'km-panel',
      top: '64%',
      left: '50%',
      title: isEn.value ? '100% Waterproof BjLAS Coated Steel' : 'Baja Lapis BjLAS 100% Tahan Air',
      description: isEn.value
        ? '55% Aluminium and 43.5% Zinc alloy layer is lifetime water-proof, mold-resistant, and 100% repellent to termites.'
        : 'Lapisan paduan 55% Aluminium dan 43.5% Seng kebal air seumur hidup, anti jamur hitam, dan 100% tidak disukai hama rayap.',
      tag: isEn.value ? 'Absolute Durability' : 'Ketahanan Mutlak'
    }
  ])

  const activeTourHotspots = computed<PintuSceneHotspot[]>(() => {
    return activeTourCategory.value === 'ruangan' ? roomHotspots.value : bathroomHotspots.value
  })

  const selectRoomModel = (model: PintuModelItem) => {
    activeRoomModelId.value = model.id
  }

  const selectBathroomModel = (model: PintuModelItem) => {
    activeBathroomModelId.value = model.id
  }

  const selectTourCategory = (cat: PintuCategory) => {
    activeTourCategory.value = cat
    activeHotspot.value = null
    if (cat === 'ruangan') {
      activeTourModelId.value = roomDoorModels.value[0].id
    } else {
      activeTourModelId.value = bathroomDoorModels.value[0].id
    }
  }

  const selectTourModel = (model: PintuModelItem) => {
    activeTourCategory.value = model.category
    activeTourModelId.value = model.id
    activeHotspot.value = null
  }

  const jumpToTour = (category: PintuCategory, modelId: string) => {
    activeTourCategory.value = category
    activeTourModelId.value = modelId
    activeHotspot.value = null
    if (typeof window !== 'undefined') {
      const el = document.getElementById('virtual-tour')
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  const toggleDoorSwing = () => {
    activeDoorSwing.value = activeDoorSwing.value === 'kanan' ? 'kiri' : 'kanan'
  }

  const setDoorSwing = (swing: PintuDoorSwing) => {
    activeDoorSwing.value = swing
  }

  const openTechnicalDrawing = (category: PintuCategory = 'ruangan') => {
    if (category === 'kamar-mandi') {
      currentModalImage.value = '/assets/pintu/spekpintukm.png'
    } else {
      currentModalImage.value = '/assets/pintu/spekpinturk.png'
    }
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  return {
    // Navigation & State
    navSections,
    activeNavSection,
    activeRoomModel,
    activeBathroomModel,
    activeDoorSwing,
    isTechnicalDrawingOpen,
    currentModalImage,
    currentModalTitle,

    // Virtual Tour State & Collections
    activeTourCategory,
    activeTourModelId,
    activeTourModel,
    activeTourHotspots,
    isTourHotspotsVisible,
    activeHotspot,

    // Data Collections
    keyMetrics,
    roomDoorModels,
    bathroomDoorModels,
    engineeringHighlights,
    accessories,

    // Actions
    selectRoomModel,
    selectBathroomModel,
    selectTourCategory,
    selectTourModel,
    jumpToTour,
    toggleDoorSwing,
    setDoorSwing,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}
