import { ref, computed } from 'vue'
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
  // Navigation Sections
  const navSections: NavSectionItem[] = [
    { id: 'overview', label: 'Tentang Produk' },
    { id: 'pintu-ruangan', label: 'Pintu Ruangan' },
    { id: 'pintu-kamar-mandi', label: 'Pintu Kamar Mandi' },
    { id: 'virtual-tour', label: 'Virtual Room Tour' },
    { id: 'keunggulan', label: 'Keunggulan Baja' },
    { id: 'aksesoris', label: 'Hardware & Kusen' },
    { id: 'kontak', label: 'Konsultasi' }
  ]

  const activeNavSection = ref('overview')

  // Core Engineering Metrics
  const keyMetrics: PintuMetric[] = [
    {
      label: 'Modulus Elastisitas',
      value: '203',
      unit: 'GPa',
      description: '70x lebih kaku dibanding pintu PVC/UPVC (2.7–3.0 GPa), daun pintu kokoh anti seret'
    },
    {
      label: 'Yield Strength',
      value: '550',
      unit: 'MPa',
      description: 'Baja mutu tinggi G550 dengan daya tahan beban dan ketahanan benturan maksimal'
    },
    {
      label: 'Standar Mutu Nasional',
      value: '4096:2007',
      unit: 'SNI',
      description: 'Baja Lapis Paduan Aluminium Seng (BjLAS) berstandar resmi Standar Nasional Indonesia'
    },
    {
      label: 'Proteksi Tropis',
      value: '100%',
      unit: 'Tahan Rayap & Karat',
      description: 'Zero maintenance seumur hidup, kebal hama rayap kayu dan tahan kelembapan konstan'
    }
  ]

  // 6 Models of Pintu Ruangan
  const roomDoorModels: PintuModelItem[] = [
    {
      id: 'calisto',
      name: 'Calisto',
      category: 'ruangan',
      image: '/assets/pintu/R-Calisto.webp',
      sceneImage: '/assets/pintu/RK-calisto.png',
      sceneRoomName: 'Kamar Tidur Utama Minimalis',
      sceneAtmosphere: 'Nuansa hangat kayu natural Acacia berpadu harmonis dengan dinding warm-white dan area kerja ergonomis.',
      finishType: 'Wood Grain Flush Sublimation',
      colorName: 'Acacia Wood Cherry',
      badge: 'Favorit Interior',
      description: 'Desain pintu interior mewah dengan permukaan rata bermotif urat kayu alami. Menggabungkan kehangatan kayu klasik dengan kekuatan baja ringan ZINIUM® anti susut.',
      features: [
        'Finishing serat kayu alami anti kelupas',
        'Struktur solid peredam suara ruangan',
        'Handle modern lever SUS304 hitam doff',
        'Zero warping: tidak melengkung di cuaca ekstrem'
      ],
      idealFor: 'Kamar Tidur Utama, Ruang Kerja, Studio Pribadi',
      dimensions: '800 × 2000 mm / 900 × 2100 mm'
    },
    {
      id: 'celeste',
      name: 'Celeste',
      category: 'ruangan',
      image: '/assets/pintu/R-Celeste.webp',
      sceneImage: '/assets/pintu/RK-celeste.png',
      sceneRoomName: 'Kamar Tidur Modern Industrial',
      sceneAtmosphere: 'Aksen strip kaca buram vertikal memberikan pencahayaan lembut dengan karakter warna abu arang modern.',
      finishType: 'Anthracite Powder Coating & Frosted Glass',
      colorName: 'Charcoal Grey',
      badge: 'Modern Industrial',
      description: 'Kombinasi panel louvers horizontal dengan strip aksen kaca buram vertikal di sisi samping. Memberikan kesan maskulin, elegan, dan estetik bagi hunian modern.',
      features: [
        'Aksen strip kaca buram transmisi cahaya lembut',
        'Warna abu-abu arang modern tahan gores',
        'Konstruksi interlocking presisi tinggi',
        'Bantalan karet gasket kedap debu dan suara'
      ],
      idealFor: 'Pintu Kamar Tidur Modern, Apartemen, Ruang Rapat',
      dimensions: '800 × 2000 mm / 900 × 2100 mm'
    },
    {
      id: 'cova',
      name: 'Cova',
      category: 'ruangan',
      image: '/assets/pintu/R-Cova.webp',
      sceneImage: '/assets/pintu/RK-cova.png',
      sceneRoomName: 'Studio & Ruang Kerja Lapang',
      sceneAtmosphere: 'Panel kaca luas arsitektural memaksimalkan pencahayaan antar ruang, menghadirkan estetika terbuka nan luas.',
      finishType: 'Slim Frame Black Anodized & Architectural Glass',
      colorName: 'Hitam Doff Minimalis',
      badge: 'Full Glass Elegance',
      description: 'Pintu berbingkai profil baja tipis hitam minimalis dengan panel kaca arsitektural penuh. Menghadirkan kesan lapang, modern, dan memaksimalkan pencahayaan antar ruangan.',
      features: [
        'Panel kaca tempered arsitektural transparan / buram',
        'Profil slim frame baja ringan berkekuatan tinggi',
        'Membuka pandangan ruang menjadi lebih luas',
        'Cocok untuk partisi ruang kantor dan living room'
      ],
      idealFor: 'Ruang Keluarga, Ruang Rapat Kantor, Balkon Interior',
      dimensions: '800 × 2000 mm / 900 × 2100 mm'
    },
    {
      id: 'esencia',
      name: 'Esencia',
      category: 'ruangan',
      image: '/assets/pintu/R-Esencia.webp',
      sceneImage: '/assets/pintu/RK-esencia.png',
      sceneRoomName: 'Kamar Tidur Kontemporer Elegan',
      sceneAtmosphere: 'Tekstur alur kayu horizontal berbingkai simetris menghadirkan ketenangan visual yang mewah.',
      finishType: 'Textured Wood Inlay & Contemporary Stiles',
      colorName: 'Warm Teak Wood',
      badge: 'Arsitektural Kontemporer',
      description: 'Menampilkan komposisi bingkai tegak (*stiles*) dengan isian panel bertekstur horizontal yang simetris. Memberikan nuansa mewah nan hangat khas hunian berkelas.',
      features: [
        'Tekstur garis horizontal embos presisi',
        'Ketahanan benturan tingkat tinggi',
        'Warna cokelat kayu tropis awet puluhan tahun',
        'Bebas dari rayap bubuk dan jamur pelapukan'
      ],
      idealFor: 'Kamar Tidur Tamu, Kamar Hotel, Ruang Direksi',
      dimensions: '800 × 2000 mm / 900 × 2100 mm'
    },
    {
      id: 'fuerte-ruangan',
      name: 'Fuerte Ruangan',
      category: 'ruangan',
      image: '/assets/pintu/R-Fuerte.webp',
      sceneImage: '/assets/pintu/RK-fuerte.png',
      sceneRoomName: 'Kamar Tidur Skandinavia Bersih',
      sceneAtmosphere: 'Warna putih cerah dengan tekstur relief horizontal menciptakan kesan ruangan yang lebih lapang, bersih, dan terang.',
      finishType: 'Monochrome Relief Powder Coating',
      colorName: 'Pure White Minimalist',
      badge: 'Scandinavian Clean',
      description: 'Panel pintu putih bersih dengan tekstur relief horizontal penuh yang memberikan aksen garis tegas dan bersih untuk interior bertema Skandinavia atau minimalis modern.',
      features: [
        'Permukaan putih bersih anti kusam dan mudah dibersihkan',
        'Relief horizontal berdimensi presisi tinggi',
        'Karet seal peredam suara benturan',
        'Tahan goresan dan benturan harian'
      ],
      idealFor: 'Kamar Anak, Ruang Belajar, Koridor Interior',
      dimensions: '800 × 2000 mm / 900 × 2100 mm'
    },
    {
      id: 'sentinel',
      name: 'Sentinel',
      category: 'ruangan',
      image: '/assets/pintu/R-Sentinel.webp',
      sceneImage: '/assets/pintu/RK-sentinel.png',
      sceneRoomName: 'Kamar Tidur Privat Eksekutif',
      sceneAtmosphere: 'Kekuatan baja padat bernuansa Zinc Metal Anthracite dengan aksen kaca buram vertikal untuk privasi paripurna.',
      finishType: 'Solid Anthracite Panel with Light Inlay',
      colorName: 'Zinc Metal Anthracite',
      badge: 'Executive Modern',
      description: 'Pintu solid berwarna abu-abu gelap berwibawa dengan sisipan vertikal kaca buram yang proporsional. Solusi pintu interior representatif untuk ruangan privat dan eksekutif.',
      features: [
        'Panel solid kokoh dengan modulus elastisitas 203 GPa',
        'Aksen strip kaca memberikan privasi 100%',
        'Sistem kunci komputer presisi keamanan tinggi',
        'Tidak merambatkan api (Fire-retardant metal core)'
      ],
      idealFor: 'Ruang Kantor, Ruang Kerja Eksekutif, Kamar Tidur',
      dimensions: '800 × 2000 mm / 900 × 2100 mm'
    }
  ]

  // 6 Models of Pintu Kamar Mandi
  const bathroomDoorModels: PintuModelItem[] = [
    {
      id: 'brisa',
      name: 'Brisa',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Brisa.webp',
      sceneImage: '/assets/pintu/KMI-brisa.png',
      sceneRoomName: 'Kamar Mandi Residensial Modern',
      sceneAtmosphere: 'Sirkulasi udara optimal melalui kisi jalusi louver ganda dipadu privasi strip kaca buram vertikal.',
      finishType: 'Powder Coating Warm Cream with Frosted Glass',
      colorName: 'Warm Cream White',
      badge: 'Sirkulasi & Cahaya',
      description: 'Pintu kamar mandi bernuansa hangat dengan strip kaca buram vertikal di sisi kiri untuk pencahayaan alami dan kisi jalusi louver ganda untuk sirkulasi udara bebas pengap.',
      features: [
        'Kisi ventilasi louver menjaga kelembapan seimbang',
        'Panel kaca buram meneruskan cahaya tanpa tembus pandang',
        '100% tahan cipratan air konstan seumur hidup',
        'Kebal dari lumut, jamur hitam, dan pembusukan'
      ],
      idealFor: 'Kamar Mandi Utama, Toilet Residensial, Master Bathroom',
      dimensions: '700 × 2000 mm / 800 × 2000 mm'
    },
    {
      id: 'frosta',
      name: 'Frosta',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Frosta.webp',
      sceneImage: '/assets/pintu/KMI-frosta.png',
      sceneRoomName: 'Kamar Mandi Minimalis Terang',
      sceneAtmosphere: 'Penerangan alami maksimal dari panel kaca buram atas dipadu kisi ventilasi bawah untuk area basah segar.',
      finishType: 'Bright White Coating with Upper Frosted Glass',
      colorName: 'Bright White',
      badge: 'Pilihan Terfavorit',
      description: 'Desain paling populer untuk kamar mandi modern. Panel kaca buram berukuran luas di bagian atas memberikan penerangan alami maksimal, dipadukan louver ventilasi di bagian bawah.',
      features: [
        'Panel kaca buram atas memaksimalkan cahaya siang hari',
        'Louver bawah mengalirkan udara segar mencegah bau lembap',
        'Baja ZINIUM® G550 tidak akan lapuk terkena air sabun',
        'Kusen presisi interlocking mudah dipasang pada dinding keramik'
      ],
      idealFor: 'Kamar Mandi Hunian, Toilet Tamu, Villa & Homestay',
      dimensions: '700 × 2000 mm / 800 × 2000 mm'
    },
    {
      id: 'fuerte-km',
      name: 'Fuerte Kamar Mandi',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Fuerte.webp',
      sceneImage: '/assets/pintu/KMI-fuerte.png',
      sceneRoomName: 'Kamar Mandi Sirkulasi 360°',
      sceneAtmosphere: 'Ventilasi jalusi louver penuh menjaga kamar mandi selalu kering, sejuk, bebas jamur dan bau lembap.',
      finishType: 'Full Louver Ventilation System',
      colorName: 'Clean White',
      badge: 'Ventilasi Maksimal',
      description: 'Menghadirkan kisi-kisi jalusi louver penuh dari atas hingga bawah pintu. Pilihan terbaik untuk kamar mandi dengan sirkulasi udara terbatas atau area basah berkelembapan tinggi.',
      features: [
        'Sirkulasi udara 360 derajat bebas pengap dan bau',
        'Bilah kisi interlocking kokoh dan rapat tanpa celah tembus',
        'Air cipratan langsung mengalir turun tanpa meresap',
        'Material 100% logam anorganik anti rayap'
      ],
      idealFor: 'Kamar Mandi Basah, Area Laundry, Toilet Umum',
      dimensions: '700 × 2000 mm / 800 × 2000 mm'
    },
    {
      id: 'fuerte-2',
      name: 'Fuerte 2 (Panel Alur)',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Fuerte-2.webp',
      sceneImage: '/assets/pintu/KMI-fuerte2.png',
      sceneRoomName: 'Kamar Mandi Privat Elegan',
      sceneAtmosphere: 'Panel solid alur vertikal memberi privasi total tanpa celah pandang dengan ketahanan karat absolut.',
      finishType: 'Vertical Grooved Full Panel',
      colorName: 'Soft Almond Cream',
      badge: 'Privasi Penuh',
      description: 'Pintu kamar mandi solid tanpa kaca dengan profil alur garis vertikal yang elegan. Memberikan privasi total 100% dengan tetap menjaga ketahanan air superior baja ringan.',
      features: [
        'Privasi total tanpa bidang kaca',
        'Alur profil vertikal kokoh menambah rigiditas daun pintu',
        'Tahan semprotan shower dan uap air panas',
        'Pembersihan sangat mudah cukup dilap kain basah'
      ],
      idealFor: 'Kamar Mandi Privat, Toilet Kering, Kamar Bilas',
      dimensions: '700 × 2000 mm / 800 × 2000 mm'
    },
    {
      id: 'serra',
      name: 'Serra',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Serra.webp',
      sceneImage: '/assets/pintu/KMI-serra.png',
      sceneRoomName: 'Kamar Mandi Simetris Bersih',
      sceneAtmosphere: 'Dua zona ventilasi independen atas dan bawah mempercepat sirkulasi uap air panas setelah mandi.',
      finishType: 'Dual Section Louver Clean White',
      colorName: 'Pure White',
      badge: 'Dual Louver Symmetrical',
      description: 'Mengusung dua kompartemen kisi jalusi louver yang simetris atas dan bawah. Memaksimalkan pertukaran udara segar di bagian atas dan pembuangan uap air di bagian bawah.',
      features: [
        'Dua zona ventilasi independen atas dan bawah',
        'Desain proporsional modern minimalis',
        'Tahan karat garam dan air dengan coating khusus',
        'Tidak berisik saat terhembus angin'
      ],
      idealFor: 'Kamar Mandi Servis, Toilet Umum Kantor, Kost Modern',
      dimensions: '700 × 2000 mm / 800 × 2000 mm'
    },
    {
      id: 'velva',
      name: 'Velva',
      category: 'kamar-mandi',
      image: '/assets/pintu/KM-Velva.webp',
      sceneImage: '/assets/pintu/KMI-velva.png',
      sceneRoomName: 'Kamar Mandi Zen Kontemporer',
      sceneAtmosphere: 'Dua bidang panel alur vertikal berpalang tengah memberikan kesan kokoh, rapi, dan estetis.',
      finishType: 'Dual Section Vertical Grooves',
      colorName: 'Warm Ivory',
      badge: 'Klasik Kontemporer',
      description: 'Menampilkan dua bidang panel alur vertikal yang dipisahkan palang horizontal penyeimbang di tengah. Tampilan bersih, kokoh, dan berkarakter khas pintu arsitektur Jepang modern.',
      features: [
        'Desain panel ganda kokoh dan berdimensi',
        'Kekakuan tinggi tidak mudah penyok terkena benturan',
        'Bahan ramah lingkungan 100% dapat didaur ulang',
        'Pilihan ideal untuk kamar mandi bernuansa zen'
      ],
      idealFor: 'Kamar Mandi Hunian Minimalis, Hotel Butik, Cafe & Resto',
      dimensions: '700 × 2000 mm / 800 × 2000 mm'
    }
  ]

  // 4 Engineering Highlights
  const engineeringHighlights: PintuHighlightItem[] = [
    {
      id: 'stiffness',
      icon: 'ShieldCheck',
      title: 'Kekakuan Struktural Tertinggi (203 GPa)',
      metric: '203 GPa vs 2.7 GPa (PVC)',
      description: 'Baja ZINIUM® memiliki modulus elastisitas 203 GPa, menjadikannya 70 kali lebih kaku dibanding pintu PVC/UPVC konvensional. Daun pintu dijamin tidak akan lendut, turun, atau menggesek lantai sepanjang masa pakai.',
      detail: 'Struktur rangka interlocking yang kaku dan presisi'
    },
    {
      id: 'waterproof',
      icon: 'Droplets',
      title: '100% Tahan Air & Bebas Korosi',
      metric: 'Baja Lapis Paduan Al-Zn',
      description: 'Lapisan paduan Aluminium (55%), Seng (43.5%), dan Silikon (1.5%) memberikan perlindungan katodik ganda terhadap kelembapan tinggi, cipratan air harian, dan zat pembersih kamar mandi.',
      detail: 'Tidak keropos, tidak membusuk, dan anti jamur'
    },
    {
      id: 'termite',
      icon: 'ShieldAlert',
      title: 'Kebal Serangan Rayap & Anti Lapuk',
      metric: '100% Inorganik Metal Core',
      description: 'Mengeliminasi ancaman utama pintu kayu alami di iklim tropis. Material baja ringan tidak mengandung selulosa sehingga kebal 100% dari rayap tanah maupun rayap kayu kering tanpa perlu bahan kimia antirayap.',
      detail: 'Solusi permanen bebas biaya penggantian pintu'
    },
    {
      id: 'acoustic',
      icon: 'VolumeX',
      title: 'Peredam Suara & Zero Warping',
      metric: 'EPDM Rubber Weatherstrip',
      description: 'Dilengkapi karet peredam suara di sekeliling bingkai kusen untuk meminimalisir kebisingan antar ruangan serta meredam benturan saat menutup pintu. Dimensi stabil tidak memuai saat cuaca panas.',
      detail: 'Kenyamanan akustik optimal untuk ruang tidur dan kerja'
    }
  ]

  // Accessories & Hardware
  const accessories: PintuAccessoryItem[] = [
    {
      name: 'Kusen Pintu Baja Ringan ZINIUM®',
      subtitle: 'Rangka Penopang Struktural Presisi',
      image: '/assets/img/produk-hollow-aksesoris.png',
      description: 'Kusen arsitektural berbahan BjLAS ZINIUM® G550 yang dicetak presisi secara pabrikasi. Tahan terhadap semen basah dan plesteran dinding bata tanpa risiko korosi atau melengkung.',
      specs: [
        { label: 'Material', value: 'Baja ZINIUM® G550 SNI 4096:2007' },
        { label: 'Ketebalan Rangka', value: 'Presisi Modular KENCANA' },
        { label: 'Sistem Kunci', value: 'Interlocking Modular Profile' },
        { label: 'Kompatibilitas', value: 'Dinding Bata, Bata Ringan & Drywall' }
      ]
    },
    {
      name: 'Handle Arsitektural Stainless SUS304',
      subtitle: 'Gagang Pintu Ergonomis Anti Karat',
      image: '/assets/img/color/zincmetal.png',
      description: 'Handle pintu lever berbahan Stainless Steel SUS304 kelas arsitektural. Tahan terhadap kelembapan ekstrem kamar mandi, keringat tangan, dan zat kimia tanpa pudar atau berkarat.',
      specs: [
        { label: 'Grade Logam', value: 'Stainless Steel SUS304 Arsitektural' },
        { label: 'Ketahanan Karat', value: 'Tingkat Tinggi (Anti-Corrosive)' },
        { label: 'Desain Mekanisme', value: 'Modern Lever Ergonomic Smooth' },
        { label: 'Pilihan Warna', value: 'Matte Black / Satin Brushed Chrome' }
      ]
    },
    {
      name: 'Engsel Heavy-Duty Ball Bearing',
      subtitle: 'Sistem Ayunan Putar Halus & Senyap',
      image: '/assets/img/produk-baut-waferhead.png',
      description: 'Engsel baja anti karat dengan bantalan ball-bearing presisi. Mampu menopang bobot pintu secara stabil puluhan tahun tanpa kendur, seret, maupun menimbulkan bunyi berderit.',
      specs: [
        { label: 'Mekanisme', value: 'High-Precision Ball Bearing' },
        { label: 'Material', value: 'Baja Stainless Steel Tahan Beban' },
        { label: 'Kapasitas', value: 'Disesuaikan dengan Berat Daun Pintu' },
        { label: 'Ketahanan Putar', value: '> 100.000 Siklus Buka-Tutup' }
      ]
    },
    {
      name: 'Lockcase & Silinder Kunci Presisi',
      subtitle: 'Keamanan Tingkat Tinggi',
      image: '/assets/img/color/Group-48096290-1.png',
      description: 'Mekanisme silinder berbahan kuningan padat dengan sistem anak kunci komputer berpresisi tinggi. Memberikan keamanan maksimal, putaran grendel halus, dan anti-macet.',
      specs: [
        { label: 'Inti Silinder', value: 'Solid Brass Core' },
        { label: 'Tipe Kunci', value: 'Computer Key Precision System' },
        { label: 'Fitur', value: 'Anti-Pick & Smooth Latch Operation' },
        { label: 'Aplikasi', value: 'Pintu Ruangan & Kamar Tidur' }
      ]
    },
    {
      name: 'Rubber Weatherstrip Gasket Seal',
      subtitle: 'Peredam Benturan & Kedap Akustik',
      image: '/assets/img/color/hitam.png',
      description: 'Karet gasket EPDM elastis dipasang di alur kusen. Menutup celah udara saat pintu tertutup rapat, meredam suara hentakan, menahan debu, serta mencegah rembesan air ke luar.',
      specs: [
        { label: 'Material Dasar', value: 'High-Grade EPDM Synthetic Rubber' },
        { label: 'Fungsi', value: 'Peredam Akustik & Penahan Debu/Air' },
        { label: 'Elastisitas', value: 'Tahan Panas & Tidak Mengeras' },
        { label: 'Penempatan', value: 'Keliling Alur Kusen Pintu' }
      ]
    }
  ]

  // State
  const activeRoomModel = ref<PintuModelItem>(roomDoorModels[0])
  const activeBathroomModel = ref<PintuModelItem>(bathroomDoorModels[0])
  const activeDoorSwing = ref<PintuDoorSwing>('kanan')
  const isTechnicalDrawingOpen = ref(false)
  const currentModalImage = ref('/assets/pintu/spekpinturk.png')
  const currentModalTitle = ref('Gambar Teknis & Spesifikasi Pintu Ruangan KENCANA®')

  // Virtual Tour State
  const activeTourCategory = ref<PintuCategory>('ruangan')
  const activeTourModelId = ref<string>('calisto')
  const isTourHotspotsVisible = ref(true)
  const activeHotspot = ref<PintuSceneHotspot | null>(null)

  const activeTourModel = computed<PintuModelItem>(() => {
    if (activeTourCategory.value === 'ruangan') {
      return roomDoorModels.find((m) => m.id === activeTourModelId.value) || roomDoorModels[0]
    }
    return bathroomDoorModels.find((m) => m.id === activeTourModelId.value) || bathroomDoorModels[0]
  })

  // In-Situ Architectural Hotspots
  const roomHotspots: PintuSceneHotspot[] = [
    {
      id: 'r-handle',
      top: '47%',
      left: '34%',
      title: 'Handle Lever SUS304 Hitam Doff',
      description: 'Gagang pintu arsitektural Stainless Steel SUS304 tahan korosi dengan mekanisme putaran halus dan silinder kunci komputer anti-pick.',
      tag: 'Hardware Presisi'
    },
    {
      id: 'r-panel',
      top: '28%',
      left: '50%',
      title: 'Panel Baja Ringan ZINIUM® Anti Susut',
      description: 'Inti baja mutu tinggi G550 modulus elastisitas 203 GPa dengan sublimasi serat kayu alami. Tidak akan melengkung atau menyusut akibat AC atau perubahan cuaca.',
      tag: 'Inti Struktural'
    },
    {
      id: 'r-frame',
      top: '12%',
      left: '27%',
      title: 'Kusen Modular KENCANA® & Karet EPDM',
      description: 'Kusen presisi interlocking pabrikasi dilengkapi karet gasket kedap suara untuk kenyamanan privasi kamar tidur.',
      tag: 'Kusen Kedap'
    }
  ]

  const bathroomHotspots: PintuSceneHotspot[] = [
    {
      id: 'km-handle',
      top: '44%',
      left: '67%',
      title: 'Handle Arsitektural Tahan Lembap',
      description: 'Stainless Steel SUS304 tahan semprotan air, uap panas mandi, serta zat kimia sabun tanpa risiko pudar atau timbul karat.',
      tag: 'Hardware Anti Karat'
    },
    {
      id: 'km-vent',
      top: '22%',
      left: '50%',
      title: 'Panel Cahaya & Ventilasi Terintegrasi',
      description: 'Transmisi pencahayaan alami tanpa mengorbankan privasi, dipadukan sirkulasi udara aktif mencegah ruang mandi pengap.',
      tag: 'Sirkulasi Sehat'
    },
    {
      id: 'km-panel',
      top: '64%',
      left: '50%',
      title: 'Baja Lapis BjLAS 100% Tahan Air',
      description: 'Lapisan paduan 55% Aluminium dan 43.5% Seng kebal air seumur hidup, anti jamur hitam, dan 100% tidak disukai hama rayap.',
      tag: 'Ketahanan Mutlak'
    }
  ]

  const activeTourHotspots = computed<PintuSceneHotspot[]>(() => {
    return activeTourCategory.value === 'ruangan' ? roomHotspots : bathroomHotspots
  })

  const selectRoomModel = (model: PintuModelItem) => {
    activeRoomModel.value = model
  }

  const selectBathroomModel = (model: PintuModelItem) => {
    activeBathroomModel.value = model
  }

  const selectTourCategory = (cat: PintuCategory) => {
    activeTourCategory.value = cat
    activeHotspot.value = null
    if (cat === 'ruangan') {
      activeTourModelId.value = roomDoorModels[0].id
    } else {
      activeTourModelId.value = bathroomDoorModels[0].id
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
      currentModalTitle.value = 'Gambar Teknis & Detail Spesifikasi Pintu Kamar Mandi KENCANA®'
    } else {
      currentModalImage.value = '/assets/pintu/spekpinturk.png'
      currentModalTitle.value = 'Gambar Teknis & Detail Spesifikasi Pintu Ruangan KENCANA®'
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
