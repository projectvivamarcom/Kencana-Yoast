import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem,
  RoofingShowcaseItem
} from '~/types/roofing'

export const useTurbinVentilatorProduct = () => {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const isTechnicalDrawingOpen = ref(false)
  const activeNavSection = ref('Spesifikasi')
  const selectedColor = ref<ColorSwatchItem | null>(null)

  const openTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const selectColor = (swatch: ColorSwatchItem) => {
    selectedColor.value = swatch
  }

  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  // Natural Aluminum & Silver finish, Charcoal, White matching live mockup
  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'netral-zinium',
      name: isEn.value ? 'Neutral' : 'Netral',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
      description: 'Zinium Natural Spangle'
    },
    {
      id: 'hitam-rumbai',
      name: isEn.value ? 'Black' : 'Hitam',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-hitam-rumbai.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
      description: 'Charcoal Black'
    },
    {
      id: 'putih-doff',
      name: isEn.value ? 'White' : 'Putih',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-putih-doff.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
      description: 'Solid White'
    }
  ]

  // Key metrics 4-column bar
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Total Height' : 'Tinggi Total', value: '80 cm' },
    { label: isEn.value ? 'Vane Diameter' : 'Diameter Kincir', value: '61.5 cm' },
    { label: isEn.value ? 'Vane Height' : 'Tinggi Kincir', value: '42 cm' },
    { label: isEn.value ? 'Upper Base Collar' : 'Pangkon Atas', value: 'Diameter 55 cm' }
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550',
      sublabel: isEn.value ? 'Minimum yield strength 5500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Coating Protection' : 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ])

  // Showcase Cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: 'Zero Energy 24/7',
      title: isEn.value ? 'Creates Cool and Comfortable Air' : 'Menciptakan Udara Sejuk dan Nyaman',
      description: isEn.value
        ? 'Operates automatically utilizing thermal pressure differences (thermosiphon) and outdoor winds to rotate turbine vanes, continuously extracting heat and air pollutants.'
        : 'Bekerja secara otomatis memanfaatkan perbedaan tekanan termal (thermosiphon) dan hembusan angin luar untuk memutar sirip turbin, mengeluarkan hawa panas dan polutan udara secara terus menerus.',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator-showcase-card1.webp',
      imageAlt: isEn.value ? 'Kencana Turbin Ventilator Complete Unit' : 'Turbin Ventilator Kencana Unit Lengkap',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Cooler & Healthier Workspace',
      title: isEn.value ? 'Saves Electrical Energy' : 'Menghemat Energi Listrik',
      description: isEn.value
        ? 'Boosts work productivity by creating a cool, dry, and fresh working environment in factories or warehouses without electrical energy.'
        : 'Membantu meningkatkan produktivitas kerja dengan menciptakan lingkungan kerja pabrik atau gudang yang sejuk, kering, dan bebas dari pengap.',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator-showcase-card2.webp',
      imageAlt: isEn.value ? 'Curved Vane Rotor of Kencana Turbin Ventilator' : 'Sirip Lengkung Kincir Turbin Ventilator Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'All-Weather Bearing',
      title: isEn.value ? 'Corrosion Resistant & Low Maintenance' : 'Tahan Korosi dan Minim Perawatan',
      description: isEn.value
        ? 'Weather-resistant aluminium material with dust- and water-sealed precision bearings rotates smoothly and silently.'
        : 'Material aluminium tahan cuaca dengan sistem putaran bearing kedap debu dan air, berputar hening tanpa suara bising.',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator-showcase-card3.webp',
      imageAlt: isEn.value ? 'Kencana Aluminium Turbin Ventilator 3D' : 'Turbin Ventilator Aluminium Kencana 3D',
      fit: 'cover'
    }
  ])

  // Features list
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Premium Quality' : 'Kualitas Premium',
      description: isEn.value
        ? 'Crafted from strong, sturdy, and high-precision materials for perfect installation results.'
        : 'Terbuat dari material berkualitas tinggi yang kuat, kokoh, dan presisi untuk hasil pemasangan yang sempurna.',
      iconName: 'premium-quality 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'High Precision' : 'Presisi tinggi',
      description: isEn.value
        ? 'Accurate, consistent dimensions ensure easier and neat installation without gaps.'
        : 'Ukuran yang akurat dan konsisten memastikan pemasangan lebih mudah dan rapi tanpa celah.',
      iconName: 'measure 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Easy to Install' : 'Mudah dipasang',
      description: isEn.value
        ? 'Engineered for simple installation, suitable for various building construction projects.'
        : 'Dirancang untuk mempermudah proses instalasi plafon, cocok untuk berbagai jenis proyek konstruksi.',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Professional Appearance' : 'Tampilan profesional',
      description: isEn.value
        ? 'Smooth and clean finish imparts a premium aesthetic look to the finished structure.'
        : 'Finishing halus dan rapi memberikan kesan lebih estetik dan premium pada hasil akhir pemasangan.',
      iconName: 'premium-quality 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Rust Resistant & Durable' : 'Anti karat dan tahan lama',
      description: isEn.value
        ? 'Manufactured with high-quality corrosion-resistant materials.'
        : 'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Standard Turbin Ventilator (Vane 61.5 cm)' : 'Turbin Ventilator Standar (Kincir 61.5 cm)',
      code: 'TRB-VNT-615-STD',
      lebarEfektif: '61.5 cm',
      tinggiGelombang: '80 cm',
      aplikasi: isEn.value
        ? 'Total Height 80 cm — Most popular standard for factories, industrial warehouses, workshops, and modern farms.'
        : 'Tinggi Total 80 cm — Standar terfavorit untuk pabrik, gudang industri, bengkel, dan peternakan modern.'
    },
    {
      name: isEn.value ? 'Residential Turbin Ventilator (Homes)' : 'Turbin Ventilator Residential (Rumah Tinggal)',
      code: 'TRB-VNT-450-RSD',
      lebarEfektif: '45.0 cm',
      tinggiGelombang: '65 cm',
      aplikasi: isEn.value
        ? 'Compact format for residential homes, shophouses, restaurants, and commercial kitchens.'
        : 'Format kompak untuk atap rumah tinggal, ruko, restoran, dan dapur komersial.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Turbine Base Mounting Plate' : 'Base Plate Dudukan Turbin',
      subtitle: isEn.value ? 'Roof Wave Adaptive Base Plate' : 'Plat Dudukan Menyesuaikan Gelombang Atap',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Base Mounting',
      description: isEn.value
        ? 'Profile plate matching metal roofing corrugations for level, watertight turbine collar installation.'
        : 'Plat penyesuai lekuk gelombang atap spandek untuk dudukan pangkon turbin yang rata dan kedap air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: isEn.value ? 'Thickness' : 'Tebal', value: '0.40 - 0.50 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Special Screws with Watertight EPDM Washers' : 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description: isEn.value
        ? 'Fasteners for securing turbine bases to steel purlins with anti-leak elastic EPDM rubber washers.'
        : 'Baut pengunci pangkon turbin pada gording baja dengan washer karet EPDM elastis anti bocor.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ])

  // Step-by-step installation instructions
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Determine ventilator placement points on the roof slope near the ridge crest for maximum hot air convection exhaust.',
    'Cut circular openings into the roof sheets according to the collar diameter (55 cm diameter).',
    'Install base plate and lower collar, then adjust the collar throat angle so the turbine rotor sits vertically level.',
    'Fasten collar to roof purlins using SDS screws with EPDM washers and apply waterproof silicone sealant around the perimeter.',
    'Mount the turbine vane rotor onto the collar throat, tighten the locking bolts, and verify smooth, silent rotation under gentle breezes.'
  ] : [
    'Tentukan titik penempatan turbin ventilator pada lereng atap dekat puncak bubungan untuk mendapatkan hisapan konveksi udara panas maksimal.',
    'Potong bukaan lingkaran pada lembaran atap sesuai diameter pangkon turbin (diameter 55 cm).',
    'Pasang base plate dan pangkon bawah turbin, lalu atur sudut kemiringan leher turbin agar posisi kincir berada dalam keadaan tegak lurus (vertikal).',
    'Kencangkan pangkon ke gording atap menggunakan baut SDS ber-ring EPDM dan aplikasikan lem silikon sealant kedap air pada sekeliling sambungan plat.',
    'Pasang kincir turbin di atas leher pangkon, kencangkan baut pengunci kincir, dan pastikan kincir dapat berputar bebas dan lancar dengan tiupan angin lembut.'
  ])

  const productData = computed(() => ({
    title: 'Turbin Ventilator',
    category: isEn.value ? 'Roof Structural' : 'Struktural Atap',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Accessories' : 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-turbin-ventilator.webp',
    introBadge: 'KENCANA Natural Roof Ventilation',
    introHeading: isEn.value
      ? 'Turbin Ventilator, 24-Hour Zero-Electricity Natural Air Circulation Solution'
      : 'Turbin Ventilator Solusi Sirkulasi Udara Alami Bebas Biaya Listrik 24 Jam',
    introDescription: isEn.value
      ? 'KENCANA Turbin Ventilator provides an efficient and economical ventilation solution to improve building airflow.'
      : 'Turbin Ventilator KENCANA hadir sebagai solusi ventilasi yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan.',
    sideImage: '/assets/roofing-walling/aksesoris/turbin-ventilator.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-turbin-ventilator.webp',
    technicalBannerText: isEn.value
      ? 'An efficient, economical ventilation solution to enhance airflow in buildings without electricity.'
      : 'Solusi ventilasi yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan tanpa energi listrik.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-turbin-ventilator.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Turbin-Ventilator.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  }))

  return {
    productData,
    navSections,
    colorSwatches,
    keyMetrics,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
