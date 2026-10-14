import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { ref } from 'vue'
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

  const navSections: NavSectionItem[] = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  // Natural Aluminum & Silver finish, Charcoal, White matching live mockup
  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'netral-zinium',
      name: 'Netral',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
      description: 'Zinium Natural Spangle'
    },
    {
      id: 'hitam-rumbai',
      name: 'Hitam',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-hitam-rumbai.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
      description: 'Charcoal Black'
    },
    {
      id: 'putih-doff',
      name: 'Putih',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-putih-doff.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
      description: 'Solid White'
    }
  ]

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Tinggi Total', value: '80 cm' },
    { label: 'Diameter Kincir', value: '61.5 cm' },
    { label: 'Tinggi Kincir', value: '42 cm' },
    { label: 'Pangkon Atas', value: 'Diameter 55 cm' },
  ]

  // Parameter specifications (right side beside 3D viewer)
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G550',
      sublabel: 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Zero Energy 24/7',
      title: 'Sirkulasi Udara Alami 24 Jam Tanpa Biaya Listrik',
      description:
        'Bekerja secara otomatis memanfaatkan perbedaan tekanan termal (thermosiphon) dan hembusan angin luar untuk memutar sirip turbin, mengeluarkan hawa panas dan polutan udara secara terus menerus.',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator-showcase-card1.webp',
      imageAlt: 'Turbin Ventilator Kencana Unit Lengkap'
    },
    {
      id: 'showcase-2',
      badge: 'Cooler & Healthier Workspace',
      title: 'Menurunkan Suhu Ruangan & Menghilangkan Kelembapan',
      description:
        'Membantu meningkatkan produktivitas kerja dengan menciptakan lingkungan kerja pabrik atau gudang yang sejuk, kering, dan bebas dari pengap.',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator-showcase-card2.webp',
      imageAlt: 'Sirip Lengkung Kincir Turbin Ventilator Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'All-Weather Bearing',
      title: 'Konstruksi Aluminium Tahan Karat & Bearing Halus',
      description:
        'Material aluminium tahan cuaca dengan sistem putaran bearing kedap debu dan air, berputar hening tanpa suara bising.',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator-showcase-card3.webp',
      imageAlt: 'Turbin Ventilator Aluminium Kencana 3D'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Kualitas Premium',
      description:
        'Terbuat dari material berkualitas tinggi yang kuat, kokoh, dan presisi untuk hasil pemasangan yang sempurna.',
      iconName: 'premium-quality 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Presisi tinggi',
      description:
        'Ukuran yang akurat dan konsisten memastikan pemasangan lebih mudah dan rapi tanpa celah.',
      iconName: 'measure 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: 'Mudah dipasang',
      description:
        'Dirancang untuk mempermudah proses instalasi plafon, cocok untuk berbagai jenis proyek konstruksi.',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tampilan profesional',
      description:
        'Finishing halus dan rapi memberikan kesan lebih estetik dan premium pada hasil akhir pemasangan.',
      iconName: 'premium-quality 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: 'Anti karat dan tahan lama',
      description: 'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Turbin Ventilator Standar (Kincir 61.5 cm)',
      code: 'TRB-VNT-615-STD',
      lebarEfektif: '61.5 cm',
      tinggiGelombang: '80 cm',
      aplikasi: 'Tinggi Total 80 cm — Standar terfavorit untuk pabrik, gudang industri, bengkel, dan peternakan modern.'
    },
    {
      name: 'Turbin Ventilator Residential (Rumah Tinggal)',
      code: 'TRB-VNT-450-RSD',
      lebarEfektif: '45.0 cm',
      tinggiGelombang: '65 cm',
      aplikasi: 'Format kompak untuk atap rumah tinggal, ruko, restoran, dan dapur komersial.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Base Plate Dudukan Turbin',
      subtitle: 'Plat Dudukan Menyesuaikan Gelombang Atap',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Base Mounting',
      description:
        'Plat penyesuai lekuk gelombang atap spandek untuk dudukan pangkon turbin yang rata dan kedap air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tebal', value: '0.40 - 0.50 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Baut pengunci pangkon turbin pada gording baja dengan washer karet EPDM elastis anti bocor.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Tentukan titik penempatan turbin ventilator pada lereng atap dekat puncak bubungan untuk mendapatkan hisapan konveksi udara panas maksimal.',
    'Potong bukaan lingkaran pada lembaran atap sesuai diameter pangkon turbin (diameter 55 cm).',
    'Pasang base plate dan pangkon bawah turbin, lalu atur sudut kemiringan leher turbin agar posisi kincir berada dalam keadaan tegak lurus (vertikal).',
    'Kencangkan pangkon ke gording atap menggunakan baut SDS Kencana ber-ring EPDM dan aplikasikan lem silikon sealant kedap air pada sekeliling sambungan plat.',
    'Pasang kincir turbin di atas leher pangkon, kencangkan baut pengunci kincir, dan pastikan kincir dapat berputar bebas dan lancar dengan tiupan angin lembut.'
  ]

  const productData = {
    title: 'Turbin Ventilator',
    category: 'Struktural Atap',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-turbin-ventilator.webp',
    introBadge: 'KENCANA Natural Roof Ventilation',
    introHeading: 'Turbin Ventilator Solusi Sirkulasi Udara Alami Bebas Biaya Listrik 24 Jam',
    introDescription:
      'Turbin Ventilator KENCANA hadir sebagai solusi ventilasi alami yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan seperti pabrik, gudang, dan ruang produksi. Dirancang khusus untuk mengeluarkan udara panas dan pengap tanpa memerlukan energi listrik, produk ini menawarkan kinerja hemat energi yang sekaligus ramah lingkungan. Bebas perawatan dan tahan karat sepanjang masa.',
    sideImage: '/assets/roofing-walling/aksesoris/turbin-ventilator.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-turbin-ventilator.webp',
    technicalBannerText:
      'Solusi ventilasi yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan tanpa energi listrik.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-turbin-ventilator.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Turbin-Ventilator.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  }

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

