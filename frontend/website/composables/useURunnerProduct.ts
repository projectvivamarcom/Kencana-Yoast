import { ref } from 'vue'
import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem
} from '~/types/roofing'

export const useURunnerProduct = () => {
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

  // Exact 5 navigation tabs matching standard template & live site
  const navSections: NavSectionItem[] = [
    { id: 'Spesifikasi', label: 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' },
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  // Official Zinium Color Swatches (defaulting to Netral Zinium®)
  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Product metadata
  const productData = {
    title: 'U Runner',
    category: 'U Runner',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Rangka Partisi',
    subCategoryUrl: '/produk-sub-struktural-rangka-partisi',
    heroBgImage: '/assets/struktural/hero-u-runner.png',
    horizontalProductImage: '/assets/struktural/part-u-runner-dudukan.png',
    model3dUrl: '/assets/struktural/U-Runner-1.glb',
    introHeading: 'U Runner KENCANA® Solusi Bantalan Rangka Dinding Fleksibel',
    introDescription:
      'U Runner merupakan solusi rangka dinding baja ringan yang fleksibel untuk dipadukan dengan berbagai produk cladding KENCANA, termasuk Ceiling, maupun material penutup lain seperti papan gypsum, papan semen, dan triplek.',
    technicalDrawingImage: '/assets/struktural/spek-u-runner.png',
    technicalBannerBg: '/assets/struktural/banner-u-runner-tech.jpg',
    technicalBannerText:
      'U Runner presisi tinggi sebagai bantalan atas dan bawah tiang Metal Stud, menjaga dinding sekat tetap tegak siku 90°, kokoh, dan lurus sempurna.'
  }

  // 3 Pure HTML Anatomy cards replacing baked text graphic
  const showcaseItems = [
    {
      id: 'showcase-1',
      badge: 'Proteksi Maksimal',
      title: 'Tahan Api & Anti Rayap',
      description:
        'Material baja ringan non-combustible tidak menyebarkan kobaran api dan 100% bebas dari risiko rayap serta keropos, memberikan keamanan struktural sekat ruangan seumur hidup.',
      image: '/assets/struktural/part-u-runner-tahanapi.png',
      imageAlt: 'U Runner Tahan Api'
    },
    {
      id: 'showcase-2',
      badge: 'Presisi Struktur',
      title: 'Ringan & Praktis',
      description:
        'Profil berbobot enteng dengan akurasi tekukan milimeter memudahkan pemotongan serta perakitan lurus pada garis acuan lantai dan langit-langit tanpa defleksi bengkok.',
      image: '/assets/struktural/part-u-runner-ringan.png',
      imageAlt: 'U Runner Ringan & Praktis'
    },
    {
      id: 'showcase-3',
      badge: 'Dudukan Kokoh',
      title: 'Bantalan Tiang Sempurna',
      description:
        'Flange kanal U dirancang presisi memeluk tiang Metal Stud Kencana dengan pas, menstabilkan posisi vertikal tiang partisi agar dinding sekat kokoh dan tidak bergetar.',
      image: '/assets/struktural/part-u-runner-dudukan.png',
      imageAlt: 'U Runner Dudukan Kokoh Tiang Partisi'
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '75 × 31 mm' },
    { label: 'Tinggi Sayap', value: '31 mm' },
    { label: 'Ketebalan', value: '0.35 | 0.40 | 0.45 | 0.50 mm' },
    { label: 'Panjang Standar', value: '3.00 Meter' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Dimensi Web x Flange', value: '75 mm x 31 mm' },
    { label: 'Panjang Maksimum', value: '3.00 Meter (*>3 M dapat kustom)' },
    { label: 'Pasangan Sistem', value: 'Dudukan Tiang Metal Stud Kencana', isHighlight: true }
  ]

  // Key core specs matching live website
  const coreSpecs = [
    { label: 'Material', value: 'Zinium® G550', sub: 'Tegangan leleh minimum 5500 kg/cm²' },
    { label: 'SNI Material', value: '4096:2007' },
    { label: 'Panjang Standar', value: '3 Meter' },
    { label: 'Lapisan Pelindung', value: 'Zinc – Aluminium' }
  ]

  // Complete Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'U Runner KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Partisi / Drywall Track' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® G550 Berkekuatan Tarik Tinggi' },
    { label: 'SNI Material', value: 'SNI 4096:2007 / SNI 8399:2017' },
    { label: 'Lapisan Pelindung', value: 'Aluminium-Zinc (55% Al, 43.5% Zn, 1.5% Si)' },
    { label: 'Dimensi Web x Flange', value: '75 mm x 31 mm' },
    { label: 'Panjang Standar', value: '3.00 Meter (Custom potongan tersedia)' },
    { label: 'Pilihan Ketebalan', value: '0.35 mm | 0.40 mm | 0.45 mm | 0.50 mm (#TidakTipuTipu)' },
    { label: 'Bentuk Penampang', value: 'Kanal U Terbuka Presisi Tanpa Lipatan Bibir Dalam' },
    { label: 'Pasangan Sistem', value: 'Kompatibel presisi sebagai bantalan Metal Stud Kencana 73x26 mm' },
    { label: 'Kompatibilitas Penutup', value: 'Papan Gypsum, Kalsiboard / GRC Board, Multipleks, PVC Cladding' },
    { label: 'Ketahanan Karat', value: 'Tahan korosi tinggi di iklim tropis lembab' },
    { label: 'Aplikasi Pemasangan', value: 'Track dudukan lantai dan plafon untuk dinding partisi interior komersial & residensial' }
  ]

  // The 8 EXACT Features from live site
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Ringan dan Praktis',
      description:
        'Bobot ringan memudahkan penanganan di area proyek bertingkat serta mempercepat kecepatan pemasangan trek dasar partisi.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-2',
      title: 'Tahan Api',
      description:
        'Material baja lapis tahan api (non-combustible) yang tidak merambatkan kobaran api, meningkatkan standar keselamatan gedung modern.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Tanpa Pengecatan Ulang',
      description:
        'Lapisan Zinium® melindungi permukaan baja dari karat secara permanen tanpa perlu biaya pelapisan cat anti-karat tambahan.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-4',
      title: 'Pemasangan Mudah',
      description:
        'Profil lurus presisi mudah dipasang mengikuti garis acuan lantai dan disekrup atau diangkur dengan stabil dan cepat.',
      iconName: 'Wrench'
    },
    {
      id: 'feat-5',
      title: 'Kaku & Rigid',
      description:
        'Baja bermutu tinggi menjaga bentuk profil tetap lurus dan tidak melintir saat menahan beban tekuk tiang partisi.',
      iconName: 'Maximize2'
    },
    {
      id: 'feat-6',
      title: 'Anti Rayap',
      description:
        'Bahan baja 100% kebal terhadap ancaman rayap, jamur, serta pembusukan akibat kelembaban lantai semen atau dak beton.',
      iconName: 'Shield'
    },
    {
      id: 'feat-7',
      title: 'Spangle/Bunga Baja Nampak Jelas',
      description:
        'Kristal spangle Zinium® yang berkilau rapat menandakan ketebalan lapisan aluminium seng merata sempurna di seluruh permukaan.',
      iconName: 'Award'
    },
    {
      id: 'feat-8',
      title: 'Tahan Karat',
      description:
        'Formula paduan 55% Aluminium dan 43.5% Seng memberikan ketahanan korosi hingga berkali-kali lipat dibanding baja galvanis biasa.',
      iconName: 'Scale'
    }
  ]

  // Types list matching original dimensional specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'U Runner 75×31 Standar (0.35 mm)',
      code: 'RUNNER-75-035',
      lebarEfektif: '75 mm (Lebar Bantalan / Web)',
      tinggiGelombang: '31 mm (Sayap Flange)',
      aplikasi: 'Panjang 3.00 M — Pilihan efisien untuk trek partisi ruangan kering, ruko, dan penyekat non-struktural hunian.'
    },
    {
      name: 'U Runner 75×31 Medium (0.40 – 0.45 mm)',
      code: 'RUNNER-75-040',
      lebarEfektif: '75 mm (Lebar Bantalan / Web)',
      tinggiGelombang: '31 mm (Sayap Flange)',
      aplikasi: 'Panjang 3.00 M — Ketebalan optimal untuk dinding sekat gedung kantor, perhotelan, dan rumah sakit.'
    },
    {
      name: 'U Runner 75×31 Heavy Duty (0.50 mm)',
      code: 'RUNNER-75-050',
      lebarEfektif: '75 mm (Lebar Bantalan / Web)',
      tinggiGelombang: '31 mm (Sayap Flange)',
      aplikasi: 'Panjang 3.00 M — Profil ekstra rigid untuk partisi dinding tinggi (high ceiling), partisi berbobot berat, dan studio kedap suara.'
    }
  ]

  // Compatible accessories matching partition drywall system
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Metal Stud KENCANA® 73×26',
      subtitle: 'Rangka Tiang Vertikal Dinding Partisi dengan Jalur Kabel',
      image: '/assets/struktural/prod-sub-metal-stud.webp',
      badge: 'Pasangan Resmi',
      description:
        'Profil tiang vertikal berbobot ringan dengan lubang utilitas pipa/kabel terintegrasi dan rusuk knurling pengunci sekrup gypsum.',
      specs: [
        { label: 'Dimensi', value: '73 × 26 mm' },
        { label: 'Panjang', value: '3.00 Meter' },
        { label: 'Material', value: 'Zinium® G550' }
      ]
    },
    {
      name: 'Dynabolt & Ramset Anchor',
      subtitle: 'Angkur Pengikat Track U Runner ke Lantai & Balok Beton',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Base Anchor',
      description:
        'Baut angkur ekspansi baja berkekuatan tinggi untuk mengunci posisi track U-Runner ke lantai screed semen atau dak beton secara permanen.',
      specs: [
        { label: 'Ukuran', value: 'M8 × 40 mm / M10 × 50 mm' },
        { label: 'Bahan', value: 'Baja Galvanis Tahan Getaran' },
        { label: 'Aplikasi', value: 'Penguncian Track Bawah & Atas' }
      ]
    },
    {
      name: 'Wafer Head SDS Screw',
      subtitle: 'Sekrup Pengikat Sambungan Stud ke Runner',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Rangka',
      description:
        'Sekrup berkepala tipis wafer yang mengikat pertemuan sayap Metal Stud dan U-Runner dengan rata tanpa membuat gundukan saat ditutup papan gipsum.',
      specs: [
        { label: 'Ukuran', value: '10 × 16 mm / 8 × 13 mm' },
        { label: 'Mata Bor', value: 'Self Drilling Wafer Head' },
        { label: 'Finishing', value: 'Zinc Plated Anti Karat' }
      ]
    }
  ]

  // 5-step installation steps matching string[]
  const installationSteps: string[] = [
    'Tentukan garis lurus batas dinding sekat ruangan pada permukaan lantai dan dak plafon menggunakan laser level atau sipatan benang kapur.',
    'Letakkan profil U-Runner Kencana mengikuti garis acuan dan kunci ke lantai serta langit-langit menggunakan dynabolt atau paku ramset setiap interval 50-60 cm.',
    'Selipkan ujung tiang Metal Stud Kencana ke dalam kanal U-Runner bagian bawah dan atas, lalu putar posisi profil hingga mengunci presisi pada sudut siku 90°.',
    'Kencangkan sambungan pertemuan sayap Stud dan Runner menggunakan sekrup wafer head self-drilling agar tidak membentuk gundukan saat ditutup papan dinding.',
    'Pasang penutup papan dinding partisi secara selang-seling (staggered) dan lakukan finishing pengomponan sambungan hingga rata halus.'
  ]

  return {
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    navSections,
    colorSwatches,
    productData,
    showcaseItems,
    keyMetrics,
    compactSpecs,
    coreSpecs,
    specDetails,
    features,
    typesList,
    accessories,
    installationSteps,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
