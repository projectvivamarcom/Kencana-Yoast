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

  // Natural Aluminum & Silver finish
  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Tinggi Total', value: '80 cm' },
    { label: 'Diameter Kincir', value: '61.5 cm' },
    { label: 'Kebutuhan Listrik', value: '0 Watt (Alami)' },
    { label: 'Material Pisau', value: 'Aluminium / Zinium®' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Turbin Ventilator KENCANA®' },
    { label: 'Prinsip Kerja', value: 'Thermosiphon & Hembusan Angin Alami (Zero Electricity / 0 Watt)' },
    { label: 'Tinggi Total Unit', value: '80 cm' },
    { label: 'Diameter Kincir Turbin', value: '61.5 cm (Tinggi: 42 cm, Tebal Sirip: 0.25 – 0.30 mm)' },
    { label: 'Dimensi Pangkon Atas', value: 'Diameter Lingkaran: 55 cm' },
    { label: 'Dimensi Pangkon Bawah', value: 'Panjang 74 cm x Lebar 64 cm x Tinggi 43 cm (Tebal: 0.40 – 0.45 mm)' },
    { label: 'Material Kincir', value: 'Aluminium Ringan Mutu Tinggi / Baja Lapis Zinium® Anti Karat' },
    { label: 'Bearing System', value: 'Heavy Duty Sealed Precision Bearing (Tahan Air & Debu)' },
    { label: 'Fungsi Utama', value: 'Menghisap udara panas, pengap, debu, dan asap dari dalam ruangan secara kontinu' },
    { label: 'Aplikasi Bangunan', value: 'Pabrik Manufaktur, Gudang Logistik, Workshop, GOR, Rumah Tinggal' },
    { label: 'Biaya Perawatan', value: 'Bebas Perawatan (Maintenance-Free) & Tidak Berisik' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Zero Energy 24/7',
      title: 'Sirkulasi Udara Alami 24 Jam Tanpa Biaya Listrik',
      description:
        'Bekerja secara otomatis memanfaatkan perbedaan tekanan termal (thermosiphon) dan hembusan angin luar untuk memutar sirip turbin, mengeluarkan hawa panas dan polutan udara secara terus menerus.',
      image: '/assets/roofing-walling/aksesoris/spek-turbin-ventilator.png',
      imageAlt: 'Diagram Spesifikasi Dimensi Turbin Ventilator Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Cooler & Healthier Workspace',
      title: 'Menurunkan Suhu Ruangan & Menghilangkan Kelembapan',
      description:
        'Membantu meningkatkan produktivitas kerja dengan menciptakan lingkungan kerja pabrik atau gudang yang sejuk, kering, dan bebas dari pengap.',
      image: '/assets/roofing-walling/aksesoris/turbin-ventilator.png',
      imageAlt: 'Turbin Ventilator Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Hemat Energi 100% (Tanpa Listrik)',
      description:
        'Berputar secara alami dengan tenaga dorong angin dan konveksi udara panas, menghemat biaya tagihan listrik pabrik selamanya.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-2',
      title: 'Bebas Perawatan (Maintenance-Free)',
      description:
        'Dilengkapi bantalan bearing presisi ganda yang tertutup rapat dari debu dan air sehingga berputar hening tanpa perlu pelumasan rutin.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Material Tahan Karat & Ringan',
      description:
        'Dibuat dari paduan aluminium dan Zinium® yang tahan terhadap uap kimia ringan dan hujan asam tropis tanpa risiko berkarat.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-4',
      title: 'Desain Anti Bocor & Anti Tampias',
      description:
        'Geometri sirip melengkung saling mengunci saat berputar cepat, mencegah tetesan air hujan menerobos masuk ke dalam ruangan.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-5',
      title: 'Kapasitas Hisap Udara Besar',
      description:
        'Diameter kincir 61.5 cm mampu menghisap ribuan meter kubik udara panas per jam, menjaga sirkulasi udara gedung tetap segar.',
      iconName: 'Layers'
    },
    {
      id: 'feat-6',
      title: 'Pangkon Dudukan Kokoh & Presisi',
      description:
        'Dudukan pangkon bawah selebar 74 x 64 cm memudahkan penyesuaian sudut kemiringan pada berbagai profil atap bergelombang.',
      iconName: 'Feather'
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
        { label: 'Material', value: 'Zinium® AZ100 SNI' },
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
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Natural Roof Ventilation',
    introHeading: 'Turbin Ventilator Solusi Sirkulasi Udara Alami Bebas Biaya Listrik 24 Jam',
    introDescription:
      'Turbin Ventilator KENCANA® hadir sebagai solusi ventilasi alami yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan seperti pabrik, gudang, dan ruang produksi. Dirancang khusus untuk mengeluarkan udara panas dan pengap tanpa memerlukan energi listrik, produk ini menawarkan kinerja hemat energi yang sekaligus ramah lingkungan. Bebas perawatan dan tahan karat sepanjang masa.',
    sideImage: '/assets/roofing-walling/aksesoris/turbin-ventilator.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Solusi ventilasi yang efisien dan ekonomis untuk meningkatkan sirkulasi udara pada bangunan tanpa energi listrik.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-turbin-ventilator.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/turbin-ventilator.png',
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

