import { ref } from 'vue'
import type { NavSectionItem, ColorSwatchItem } from '~/types/product'
import type {
  RoofingMetric,
  RoofingSpecDetail,
  RoofingFeatureItem,
  RoofingTypeItem,
  RoofingAccessoryItem
} from '~/types/roofing'

export interface PipaVariant {
  id: string
  dimension: string
  name: string
  thickness: string
  length: string
  image: string
  drawingImage: string
  alt: string
  description: string
  bestFor: string
  popular?: boolean
}

export const usePipaGalvanisProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'netral-galvanis',
      name: 'Netral',
      description: 'Warna Alami Silver Metallic Zinc Galvanis',
      bgPattern: '/assets/struktural/swatch-netral.png',
      maskImage: '/assets/struktural/swatch-netral.png'
    }
  ]

  const productData = {
    title: 'Pipa Hollow Galvanis',
    category: 'Pipa Galvanis',
    parentCategory: 'Produk',
    parentCategoryUrl: '/products',
    subCategory: 'Struktural',
    subCategoryUrl: '/products?cat=pipa-galvanis',
    heroBgImage: '/assets/struktural/rangka-struktural-pipa-galvanis-1.jpg',
    horizontalProductImage: '/assets/struktural/10-pipa-galvanis.webp',
    model3dUrl: '/assets/struktural/pipa-galvanis.glb',
    has3dModel: true,
    productImage: '/assets/struktural/pipa-clean-40x60.png',
    introHeading: 'Pipa Hollow Galvanis',
    introDescription:
      'Pipa Hollow Galvanis merupakan pipa berbentuk bulat dan kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc. Lapisan zinc tersebut ditujukan untuk melindungi baja dari korosi sehingga penggunaannya lebih awet. Selain itu, konstruksi baja yang kuat membuat pipa galvanis tahan banting dan tahan lama.',
    quoteHighlight:
      'Pipa kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc',
    technicalDrawingImage: '/assets/struktural/Group-48096809-2.png',
    technicalBannerBg: '/assets/struktural/exp-decking-floordeck-kekuatan.jpg',
    technicalBannerText:
      'Pipa kotak (persegi) yang terbuat dari baja dan dilapisi oleh pelindung yang terbuat dari bahan Zinc'
  }

  // 6 Authentic Product Sizes from Kencana Factory matching Live Site
  const variants: PipaVariant[] = [
    {
      id: 'pipa-40x60',
      dimension: '40 × 60 mm',
      name: 'Pipa Galvanis 40×60',
      thickness: '0.80 - 2.30 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-clean-40x60.png',
      drawingImage: '/assets/struktural/Group-48096809-2.png',
      alt: 'Pipa Hollow Galvanis 40x60 Kencana',
      description:
        'Dimensi persegi panjang heavy-duty untuk tiang utama kanopi, balok bentang lebar, dan kerangka struktural pemikul beban.',
      bestFor: 'Tiang Kanopi & Balok Utama Konstruksi',
      popular: true
    },
    {
      id: 'pipa-20x20',
      dimension: '20 × 20 mm',
      name: 'Pipa Galvanis 20×20',
      thickness: '0.60 - 1.60 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-clean-20x20.png',
      drawingImage: '/assets/struktural/Group-48096810.png',
      alt: 'Pipa Hollow Galvanis 20x20 Kencana',
      description:
        'Dimensi kotak kompak untuk pengisi jeruji pagar, rak etalase toko, kandang ternak, dan kreasi kerajinan interior minimalis.',
      bestFor: 'Jeruji Pengisi & Kerajinan Interior'
    },
    {
      id: 'pipa-20x40',
      dimension: '20 × 40 mm',
      name: 'Pipa Galvanis 20×40',
      thickness: '0.70 - 1.80 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-clean-20x40.png',
      drawingImage: '/assets/struktural/Group-48096811.png',
      alt: 'Pipa Hollow Galvanis 20x40 Kencana',
      description:
        'Dimensi pipih persegi paling populer untuk jari-jari pagar minimalis, kisi kanopi, teralis pelindung, dan pengisi railing tangga.',
      bestFor: 'Jari-Jari Pagar Minimalis & Teralis',
      popular: true
    },
    {
      id: 'pipa-15x35',
      dimension: '15 × 35 mm',
      name: 'Pipa Galvanis 15×35',
      thickness: '0.60 - 1.40 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-clean-15x35.png',
      drawingImage: '/assets/struktural/Group-48096812.png',
      alt: 'Pipa Hollow Galvanis 15x35 Kencana',
      description:
        'Profil ramping estetis untuk kisi-kisi ventilasi udara, list dekoratif fasad, penutup celah, dan aksen arsitektural minimalis.',
      bestFor: 'Kisi Ventilasi & List Fasad Minimalis'
    },
    {
      id: 'pipa-35x35',
      dimension: '35 × 35 mm',
      name: 'Pipa Galvanis 35×35',
      thickness: '0.65 - 1.80 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-clean-35x35.png',
      drawingImage: '/assets/struktural/Group-48096813.png',
      alt: 'Pipa Hollow Galvanis 35x35 Kencana',
      description:
        'Dimensi medium serbaguna untuk tiang railing tangga, kisi-kisi fasad arsitektur modern, dan kerangka partisi interior.',
      bestFor: 'Tiang Railing Tangga & Kisi Fasad'
    },
    {
      id: 'pipa-40x40',
      dimension: '40 × 40 mm',
      name: 'Pipa Galvanis 40×40',
      thickness: '0.80 - 2.30 mm',
      length: '6.000 mm (6 Meter)',
      image: '/assets/struktural/pipa-clean-40x40.png',
      drawingImage: '/assets/struktural/Group-48096814-40x40.png',
      alt: 'Pipa Hollow Galvanis 40x40 Kencana',
      description:
        'Dimensi kotak simetris kokoh untuk tiang pagar dorong, rangka kanopi sekunder, dan struktur utama pintu gerbang perumahan.',
      bestFor: 'Bingkai Pagar & Rangka Kanopi',
      popular: true
    }
  ]

  // Bottom 4-Column Key Metrics Bar matching Image 2 & WordPress spesifikasi
  const keyMetrics: RoofingMetric[] = [
    { label: 'Ukuran', value: '15×35 | 35×35 | 20×40 | 40×60 | 20×20 | 40×40' },
    { label: 'Ketebalan', value: '(0.60 – 2.30) mm' },
    { label: 'Panjang', value: '6.000 mm (6M)' },
    { label: 'Radius Sudut', value: '1 mm (Siku 90°)' }
  ]

  // Compact 4-Row Specifications matching Image 2 Parameter box
  const compactSpecs = [
    { label: 'Bahan Material', value: 'Galvanis (Z12)' },
    { label: 'SNI Bahan', value: 'SNI 07-2053-2006' },
    { label: 'Bentuk Profil', value: 'Kotak & Persegi Panjang (Siku 90°)', isHighlight: true },
    { label: 'Panjang Standar', value: '6.000 mm (6 Meter per Batang)' }
  ]

  const coreSpecs = [
    { label: 'Bahan', value: 'Galvanis (Z12)', sub: 'Baja Karbon Berlapis Zinc Murni' },
    { label: 'SNI Bahan', value: 'SNI 07-2053-2006' },
    { label: 'Rentang Tebal', value: '(0.60 – 2.30) mm' },
    { label: 'Radius Sudut', value: '1 mm (Siku 90°)' }
  ]

  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Pipa Hollow Galvanis KENCANA®' },
    { label: 'Bahan Material', value: 'Galvanis (Z12)' },
    { label: 'SNI Bahan', value: 'SNI 07-2053-2006' },
    { label: 'Bentuk Profil', value: 'Kotak (Persegi) & Persegi Panjang (Square & Rectangular Tube)' },
    { label: 'Pilihan Ukuran', value: '15×35 | 35×35 | 20×40 | 40×60 | 20×20 | 40×40 mm' },
    { label: 'Rentang Ketebalan', value: '(0.60 – 2.30) mm' },
    { label: 'Panjang Standar', value: '6.000 mm (6,00 Meter per Batang)' },
    { label: 'Radius Sudut (Corner)', value: 'Radius 1 mm (Presisi siku 90° sempurna)' },
    { label: 'Proteksi Sambungan Las', value: 'Ditutup lapisan zinc setara (Perlindungan sama di semua sisi)' },
    { label: 'Warna / Finishing', value: 'Netral (Silver Metallic Zinc Coating)' },
    { label: 'Kuat Tarik (Tensile)', value: '≥ 400 MPa (Baja struktural mutu tinggi)' },
    { label: 'Metode Pengerjaan', value: 'Pengelasan Listrik (MIG/TIG/SMAW), Pemotongan Gerinda, Baut SDS' }
  ]

  // 8 pure-code Features matching Gambar 2 & WordPress live infographic
  const features: (RoofingFeatureItem & { icon: string; subtitle: string })[] = [
    {
      id: 'feat-1',
      title: 'Tahan Korosi Bahan Zinc',
      subtitle: 'Proteksi Maksimal',
      description:
        'Tahan korosi karena dilapisi dengan bahan zinc murni yang melindungi seluruh permukaan luar dan dalam dari kelembapan ekstrem cuaca tropis.',
      iconName: 'ShieldCheck',
      icon: 'ShieldCheck'
    },
    {
      id: 'feat-2',
      title: 'Aplikasi Konstruksi & Dekoratif',
      subtitle: 'Multifungsi',
      description:
        'Dapat diaplikasikan untuk berbagai kebutuhan konstruksi struktural (kanopi carport, tiang, gording) maupun kebutuhan dekoratif (pagar, railing, kisi-kisi).',
      iconName: 'Layers',
      icon: 'Layers'
    },
    {
      id: 'feat-3',
      title: 'Dimensi & Ketebalan Sesuai',
      subtitle: 'Presisi Akurat',
      description:
        'Dimensi ukuran dan ketebalan yang sesuai dengan spesifikasi tertera. Jaminan ketebalan riil presisi tanpa toleransi negatif tersembunyi.',
      iconName: 'Ruler',
      icon: 'Ruler'
    },
    {
      id: 'feat-4',
      title: 'Sudut Siku Pipa Presisi',
      subtitle: 'Radius 1 mm (90°)',
      description:
        'Memiliki dimensi radius sudut 1 mm sehingga pipa benar-benar siku 90° sempurna, menjamin sambungan las rapat dan perakitan rangka yang sangat rapi.',
      iconName: 'Square',
      icon: 'Square'
    },
    {
      id: 'feat-5',
      title: 'Dilapisi Zinc Sambungan Las',
      subtitle: 'Perlindungan Menyeluruh',
      description:
        'Hasil pengelasan sambungan ditutup dengan lapisan zinc yang setara sehingga memberikan perlindungan korosi yang sama merata di semua sisi.',
      iconName: 'Sparkles',
      icon: 'Sparkles'
    },
    {
      id: 'feat-6',
      title: 'Standar Nasional SNI',
      subtitle: 'Sertifikasi Resmi',
      description:
        'Memenuhi ketentuan standar SNI 07-2053-2006 untuk jaminan kekuatan mekanis dan ketahanan korosi pada struktur konstruksi.',
      iconName: 'Award',
      icon: 'Award'
    },
    {
      id: 'feat-7',
      title: 'Panjang Standar Pabrik 6 Meter',
      subtitle: 'Modul Efisien',
      description:
        'Panjang standar pabrik 6 meter per batang memudahkan perhitungan modul bentang kanopi dan menghemat sisa potongan material.',
      iconName: 'CheckCircle2',
      icon: 'CheckCircle2'
    },
    {
      id: 'feat-8',
      title: 'Kuat Tahan Banting & Awet',
      subtitle: 'Daya Tahan Tinggi',
      description:
        'Konstruksi baja struktural yang kuat membuat pipa galvanis tahan benturan, kokoh, dan tahan lama bertahun-tahun.',
      iconName: 'Maximize2',
      icon: 'Maximize2'
    }
  ]

  // Compatible accessories
  const accessories: (RoofingAccessoryItem & { type?: string })[] = [
    {
      name: 'Baut SDS (Self Drilling Screw) KENCANA',
      subtitle: 'Baut Pengikat Baja Ringan & Pipa',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener SDS',
      type: 'Fastener SDS',
      description:
        'Baut baja keras berkepala hex berlapis anti karat untuk pengikatan gording pipa hollow ke tiang atau rangka atap.',
      specs: [
        { label: 'Tipe', value: 'Hex Washer Head' },
        { label: 'Lapisan', value: 'Zinc Ruspert' },
        { label: 'Aplikasi', value: 'Rangka Kanopi' }
      ]
    },
    {
      name: 'Penutup Dop Plastik / Karet (End Cap)',
      subtitle: 'Tutup Ujung Rongga Pipa Kedap Air',
      image: '/assets/struktural/card-clean-endstop.png',
      badge: 'Proteksi Rongga',
      type: 'Proteksi Rongga',
      description:
        'Tutup ujung pipa hollow untuk mencegah masuknya air hujan, debu, dan sarang serangga ke bagian dalam profil.',
      specs: [
        { label: 'Bahan', value: 'HDPE / Karet Padat' },
        { label: 'Ukuran', value: 'Sesuai Dimensi Pipa' },
        { label: 'Fungsi', value: 'Kedap Air & Estetika' }
      ]
    },
    {
      name: 'Cat Zinc Cold Galvanize Spray',
      subtitle: 'Cat Semprot Proteksi Titik Las',
      image: '/assets/greenhouse/acc-kawat-las.webp',
      badge: 'Anti Karat Las',
      type: 'Anti Karat Las',
      description:
        'Cat semprot kaya zinc aktif untuk memulihkan lapisan pelindung anti karat pada bekas titik potong dan sambungan las listrik.',
      specs: [
        { label: 'Kandungan', value: '95% Zinc Murni' },
        { label: 'Warna', value: 'Silver Metallic' },
        { label: 'Aplikasi', value: 'Sambungan Las' }
      ]
    },
    {
      name: 'Dynabolt Penjangkar Fondasi Beton',
      subtitle: 'Baut Angkur Dudukan Tiang',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Angkur Tiang',
      type: 'Angkur Tiang',
      description:
        'Baut angkur ekspansi baja untuk mengikat pelat dasar tiang hollow kanopi atau tiang pagar ke lantai fondasi beton.',
      specs: [
        { label: 'Bahan', value: 'Baja Galvanis' },
        { label: 'Ukuran', value: 'M10 – M16' },
        { label: 'Aplikasi', value: 'Fondasi Kolom' }
      ]
    }
  ]

  // Applications
  const applications = [
    {
      title: 'Rangka Kanopi Carport & Garasi',
      subtitle: 'Struktur Rangka Atap Outdoor',
      description: 'Ideal untuk tiang kolom utama (40×60) dan gording kisi kanopi (20×40 / 40×40) dengan perlindungan cuaca maksimal.'
    },
    {
      title: 'Pagar Minimalis & Pintu Gerbang',
      subtitle: 'Eksterior Hunian & Komersial',
      description: 'Siku presisi radius 1 mm memberikan hasil las jeruji pagar (20×20 / 20×40) yang rapat, rapi, dan simetris.'
    },
    {
      title: 'Railing Tangga & Balkon Modern',
      subtitle: 'Elemen Pengaman Arsitektur',
      description: 'Finishing netral silver metallic memberikan kesan bersih dan elegan untuk tiang pegangan (35×35) maupun kisi pengaman.'
    },
    {
      title: 'Partisi Interior & Rak Industri',
      subtitle: 'Furnitur & Struktur Non-Struktural',
      description: 'Baja ringan kokoh tahan banting untuk rangka dinding partisi kantor, etalase toko, dan rak pergudangan tahan lama.'
    }
  ]

  // 5-step installation
  const installationSteps: string[] = [
    'Lakukan pengukuran bentang lokasi dan buat perencanaan gambar kerja modul rangka kanopi, pagar, atau partisi.',
    'Lakukan pemotongan pipa hollow galvanis menggunakan mesin gerinda cut-off secara presisi sesuai ukuran rencana.',
    'Rangkai profil pipa dengan memastikan sudut pertemuan benar-benar siku 90° (radius 1 mm) lalu lakukan pengelasan listrik (tack weld lalu full weld).',
    'Bersihkan terak las (slag) dan segera semprotkan cat zinc cold galvanize pada seluruh area bekas pengelasan agar terlindung dari karat.',
    'Lakukan penjangkaran tiang rangka ke fondasi beton menggunakan dynabolt dan pasang penutup end cap pada ujung rongga pipa.'
  ]

  // Types list matching modular specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Pipa Galvanis 40×60 mm',
      code: 'PHG-4060',
      lebarEfektif: '40 × 60 mm',
      tinggiGelombang: '0.80 – 2.30 mm (Tebal)',
      aplikasi: 'Tiang utama kanopi carport, balok bentang lebar, dan kerangka struktural pemikul beban berat.'
    },
    {
      name: 'Pipa Galvanis 40×40 mm',
      code: 'PHG-4040',
      lebarEfektif: '40 × 40 mm',
      tinggiGelombang: '0.80 – 2.30 mm (Tebal)',
      aplikasi: 'Bingkai pintu gerbang, tiang pagar dorong, rangka kanopi sekunder, dan struktur utama railing.'
    },
    {
      name: 'Pipa Galvanis 20×40 mm',
      code: 'PHG-2040',
      lebarEfektif: '20 × 40 mm',
      tinggiGelombang: '0.70 – 1.80 mm (Tebal)',
      aplikasi: 'Jari-jari pagar minimalis, kisi kanopi, teralis jendela, dan pengisi railing tangga modern.'
    },
    {
      name: 'Pipa Galvanis 35×35 mm',
      code: 'PHG-3535',
      lebarEfektif: '35 × 35 mm',
      tinggiGelombang: '0.65 – 1.80 mm (Tebal)',
      aplikasi: 'Tiang railing tangga, kisi-kisi fasad arsitektur modern, dan kerangka partisi interior.'
    },
    {
      name: 'Pipa Galvanis 20×20 mm',
      code: 'PHG-2020',
      lebarEfektif: '20 × 20 mm',
      tinggiGelombang: '0.60 – 1.60 mm (Tebal)',
      aplikasi: 'Jeruji pengisi pagar, rak etalase toko, rangka dekorasi interior, dan kreasi mebel minimalis.'
    },
    {
      name: 'Pipa Galvanis 15×35 mm',
      code: 'PHG-1535',
      lebarEfektif: '15 × 35 mm',
      tinggiGelombang: '0.60 – 1.40 mm (Tebal)',
      aplikasi: 'Kisi-kisi ventilasi udara, list dekoratif fasad, penutup celah, dan aksen arsitektural minimalis.'
    }
  ]

  // Legacy productInfo alias
  const productInfo = {
    ...productData,
    badge: 'Standar SNI 07-2053-2006',
    tagline: 'Pipa Baja Kotak & Persegi Panjang Berlapis Zinc Anti Karat Mutu SNI',
    description: productData.introDescription,
    heroImage: productData.heroBgImage,
    colorImage: '/assets/struktural/swatch-netral.png',
    youtubeUrl: 'https://www.youtube.com/watch?v=7X8h_2c5uL8',
    youtubeId: '7X8h_2c5uL8'
  }

  // SEO metadata
  const seoData = {
    title: 'Detail Produk Struktural / Pipa Galvanis - Kencana Ahlinya Baja Ringan',
    description:
      'Pipa Hollow Galvanis KENCANA®. Pipa baja kotak dan persegi panjang berstandar SNI 07-2053-2006 berlapis Zinc Z12 tahan korosi untuk konstruksi kanopi, pagar minimalis, dan dekoratif.',
    canonical: 'http://localhost:3000/products?cat=pipa-galvanis',
    ogImage: '/assets/struktural/10-pipa-galvanis.webp'
  }

  return {
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedColor,
    navSections,
    colorSwatches,
    productData,
    productInfo,
    variants,
    keyMetrics,
    compactSpecs,
    coreSpecs,
    specDetails,
    specifications: specDetails,
    features,
    typesList,
    accessories,
    applications,
    installationSteps,
    seoData,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
