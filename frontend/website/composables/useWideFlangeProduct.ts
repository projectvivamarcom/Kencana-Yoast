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

export interface WfDimensionRow {
  dimensi: string
  hxb: string
  t1: string
  t2: string
  berat: string
}

export interface WfDimensionItem {
  hxb: string
  t1: string
  t2: string
  berat: string
}

export interface WfDimensionGroup {
  dimensi: string
  items: WfDimensionItem[]
}

export const useWideFlangeProduct = () => {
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
    { id: 'Tipe', label: 'Tipe & Dimensi' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'ProdukTerkait', label: 'Produk Terkait' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = [
    {
      id: 'netral-zinium',
      name: 'Netral',
      description: 'Warna Netral Alami Baja Struktural',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
      maskImage: '/assets/struktural/swatch-netral.png'
    }
  ]

  // Key metrics 4-column bar matching live site
  const keyMetrics: RoofingMetric[] = [
    { label: 'Dimensi H x B', value: '150x75 s/d 600x300 mm' },
    { label: 'Tebal t1 (Web)', value: '4.5 - 12 mm' },
    { label: 'Tebal t2 (Flange)', value: '7 - 20 mm' },
    { label: 'Rentang Berat', value: '14.00 - 151.00 kg/m' },
  ]

  // Dimension matrix table from live site
  const wfTable: WfDimensionRow[] = [
    { dimensi: '150 x 75', hxb: '150 x 75', t1: '5', t2: '7', berat: '14.00' },
    { dimensi: '200 x 100', hxb: '198 x 99', t1: '4.5', t2: '7', berat: '18.17' },
    { dimensi: '200 x 100', hxb: '200 x 100', t1: '5.5', t2: '8', berat: '21.33' },
    { dimensi: '250 x 125', hxb: '248 x 124', t1: '5', t2: '8', berat: '25.67' },
    { dimensi: '250 x 125', hxb: '250 x 125', t1: '6', t2: '9', berat: '29.58' },
    { dimensi: '300 x 150', hxb: '298 x 149', t1: '5.5', t2: '8', berat: '32.00' },
    { dimensi: '300 x 150', hxb: '300 x 150', t1: '6.5', t2: '9', berat: '36.67' },
    { dimensi: '350 x 175', hxb: '346 x 174', t1: '6', t2: '9', berat: '41.42' },
    { dimensi: '350 x 175', hxb: '350 x 175', t1: '7', t2: '11', berat: '49.58' },
    { dimensi: '400 x 200', hxb: '396 x 199', t1: '7', t2: '11', berat: '56.58' },
    { dimensi: '400 x 200', hxb: '400 x 200', t1: '8', t2: '13', berat: '66.00' },
    { dimensi: '450 x 200', hxb: '450 x 200', t1: '9', t2: '14', berat: '76.00' },
    { dimensi: '500 x 200', hxb: '500 x 200', t1: '10', t2: '16', berat: '89.58' },
    { dimensi: '600 x 200', hxb: '600 x 200', t1: '11', t2: '17', berat: '106.00' },
    { dimensi: '600 x 300', hxb: '588 x 300', t1: '12', t2: '20', berat: '151.00' }
  ]

  // Dimension matrix table grouped for clean rendering and maintenance
  const wfDimensionGroups: WfDimensionGroup[] = [
    {
      dimensi: '150 x 75',
      items: [
        { hxb: '150 x 75', t1: '5', t2: '7', berat: '14.00' }
      ]
    },
    {
      dimensi: '200 x 100',
      items: [
        { hxb: '198 x 99', t1: '4.5', t2: '7', berat: '18.17' },
        { hxb: '200 x 100', t1: '5.5', t2: '8', berat: '21.33' }
      ]
    },
    {
      dimensi: '250 x 125',
      items: [
        { hxb: '248 x 124', t1: '5', t2: '8', berat: '25.67' },
        { hxb: '250 x 125', t1: '6', t2: '9', berat: '29.58' }
      ]
    },
    {
      dimensi: '300 x 150',
      items: [
        { hxb: '298 x 149', t1: '5.5', t2: '8', berat: '32.00' },
        { hxb: '300 x 150', t1: '6.5', t2: '9', berat: '36.67' }
      ]
    },
    {
      dimensi: '350 x 175',
      items: [
        { hxb: '346 x 174', t1: '6', t2: '9', berat: '41.42' },
        { hxb: '350 x 175', t1: '7', t2: '11', berat: '49.58' }
      ]
    },
    {
      dimensi: '400 x 200',
      items: [
        { hxb: '396 x 199', t1: '7', t2: '11', berat: '56.58' },
        { hxb: '400 x 200', t1: '8', t2: '13', berat: '66.00' }
      ]
    },
    {
      dimensi: '450 x 200',
      items: [
        { hxb: '450 x 200', t1: '9', t2: '14', berat: '76.00' }
      ]
    },
    {
      dimensi: '500 x 200',
      items: [
        { hxb: '500 x 200', t1: '10', t2: '16', berat: '89.58' }
      ]
    },
    {
      dimensi: '600 x 200',
      items: [
        { hxb: '600 x 200', t1: '11', t2: '17', berat: '106.00' }
      ]
    },
    {
      dimensi: '600 x 300',
      items: [
        { hxb: '588 x 300', t1: '12', t2: '20', berat: '151.00' }
      ]
    }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Besi Wide Flange (WF)' },
    { label: 'Dimensi H x B', value: '150 x 75 mm hingga 600 x 300 mm' },
    { label: 'Tebal t1 (Web)', value: '4.5 mm – 12 mm' },
    { label: 'Tebal t2 (Flange)', value: '7 mm – 20 mm' },
    { label: 'Rentang Berat', value: '14.00 – 151.00 kg/m' },
  ]

  // Features list (4 features matching design screenshot)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Daya Dukung Beban Ekstrem',
      description:
        'Kekuatan lentur dan momen inersia tinggi sangat efektif untuk menopang beban berat di bentang panjang tanpa tiang tengah.',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Stabilitas Struktur Superior',
      description:
        'Profil berpenampang simetris mereduksi defleksi lentur dan getaran pada gedung bertingkat dan jembatan.',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: 'Pilihan Dimensi Lengkap',
      description:
        'Tersedia mulai ukuran 150x75 mm hingga 600x300 mm memberikan fleksibilitas optimal bagi perencana struktur.',
      iconName: 'measure 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Standar Mutu SNI 07-7178-2006',
      description:
        'Diproduksi dengan toleransi presisi dan komposisi kimia terstandar nasional #TidakTipuTipu.',
      iconName: 'certificate 1.png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'WF Profil Ringan-Menengah (150x75 s/d 250x125 mm)',
      code: 'WF-LIGHT',
      lebarEfektif: 'Tinggi 150 - 250 mm | Lebar 75 - 125 mm',
      tinggiGelombang: 'Tebal Badan 4.5 - 6 mm | Tebal Sayap 7 - 9 mm',
      aplikasi: 'Panjang 12 Meter — Balok sekunder lantai, rafter portal atap bentang menengah, dan kolom kanopi komersial.'
    },
    {
      name: 'WF Profil Menengah-Besar (300x150 s/d 400x200 mm)',
      code: 'WF-MEDIUM',
      lebarEfektif: 'Tinggi 300 - 400 mm | Lebar 150 - 200 mm',
      tinggiGelombang: 'Tebal Badan 5.5 - 8 mm | Tebal Sayap 8 - 13 mm',
      aplikasi: 'Panjang 12 Meter — Balok girder utama pergudangan, balok transfer lantai gedung, dan tiang kolom portal bentang lebar.'
    },
    {
      name: 'WF Profil Berat (450x200 s/d 600x300 mm)',
      code: 'WF-HEAVY',
      lebarEfektif: 'Tinggi 450 - 600 mm | Lebar 200 - 300 mm',
      tinggiGelombang: 'Tebal Badan 9 - 12 mm | Tebal Sayap 14 - 20 mm',
      aplikasi: 'Panjang 12 Meter — Kolom utama struktur pencakar langit, landasan girder crane industri berat, dan jembatan rangka.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Kanalum (Kanal C Berat) KENCANA',
      subtitle: 'Gording Atap Zinium Tahan Karat Tanpa Cat',
      image: '/assets/struktural/prod-sub-kanalum.webp',
      badge: 'Gording Match',
      description: 'Gording atap bentang lebar yang bertumpu langsung di atas rafter balok Wide Flange.',
      specs: [
        { label: 'Panjang', value: '6.00 Meter' },
        { label: 'Lapisan', value: 'AZ 100 Hot-Dip' }
      ]
    },
    {
      name: 'CNP Baja Hitam KENCANA',
      subtitle: 'Profil Gording Rangka Dinding Industri',
      image: '/assets/struktural/card-clean-cnp-baja.png',
      badge: 'Purlin Match',
      description: 'Kanal C struktural untuk dudukan atap dan dinding cladding pada struktur rangka WF.',
      specs: [
        { label: 'Panjang', value: '6.00 Meter' },
        { label: 'Standar', value: 'SNI Industri' }
      ]
    },
    {
      name: 'Baut Mutu Tinggi (HTB A325)',
      subtitle: 'Baut Pengikat Sambungan Baja Struktural',
      image: '/assets/pendukung/baut.webp',
      badge: 'Fastener',
      description: 'Baut baja berkekuatan tarik tinggi untuk sambungan buhul momen antar balok dan kolom WF.',
      specs: [
        { label: 'Grade', value: 'A325 / Grade 8.8' },
        { label: 'Finishing', value: 'Black / Galvanized' }
      ]
    },
    {
      name: 'Kanal C (Truss) KENCANA',
      subtitle: 'Rangka Kuda-Kuda Baja Ringan Zinium G550',
      image: '/assets/struktural/prod-sub-kanal-c.webp',
      badge: 'Truss Match',
      description: 'Rangka baja ringan pengisi kubah dan overstek di atas struktur portal balok WF.',
      specs: [
        { label: 'Kuat Tarik', value: 'G550 (5500 kg/cm²)' },
        { label: 'Standar', value: 'SNI 8399:2017' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan angkur baut pondasi pedestal beton telah terpasang presisi dengan mal koordinat total station.',
    'Erection kolom Wide Flange vertikal menggunakan mobile crane, kencangkan mur base plate bersama grouting non-shrink.',
    'Angkat balok rafter WF horizontal dan posisikan di atas kepala kolom atau plat sambungan buhul portal.',
    'Pasang baut mutu tinggi (HTB) pada plat penyambung sayap dan badan (web & flange connection) sesuai torsi pengencangan terstandar.',
    'Lakukan penguncian bracing silang (cross-bracing tie rod) sebelum beban gording Kanalum dan penutup atap mulai dipasang.'
  ]

  const productData = {
    title: 'Besi Wide Flange (WF)',
    category: 'Wide Flange',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Rangka Baja Berat',
    subCategoryUrl: '/produk-sub-struktural-rangka-baja-berat',
    heroBgImage: '/assets/struktural/besi-wide-flange-hero.webp',
    introBadge: 'STRUKTUR BAJA BERAT BENTANG PANJANG & SNI 07-7178-2006',
    introHeading: 'Besi Wide Flange (WF)',
    introDescription:
      'Fungsi utamanya meliputi penggunaan sebagai balok penopang horizontal atau kolom vertikal pada berbagai bangunan, jembatan, dan struktur lainnya. WF sangat efektif untuk menopang beban berat di bentang panjang, menjadikannya pilihan ideal untuk konstruksi industri, gudang, gedung bertingkat, dan infrastruktur.',
    sideImage: '/assets/struktural/showcase-wide-flange.webp',
    horizontalProductImage: '/assets/struktural/showcase-wide-flange.webp',
    technicalBannerBg: '/assets/struktural/besi-wide-flange-banner.webp',
    technicalBannerText:
      'WF sangat efektif untuk menopang beban berat di bentang panjang',
    technicalDrawingImage: '/assets/struktural/spek-kanalum.png',
    model3dUrl: '/assets/struktural/Wide-Flange.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }

  // 3 Showcase Cards matching standard
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Bentang Panjang',
      title: 'Daya Dukung Beban Bentang Panjang Maksimal',
      description:
        'Kekuatan lentur dan momen inersia tinggi sangat efektif untuk menopang beban berat di bentang panjang tanpa tiang tengah.',
      image: '/assets/struktural/showcase-wide-flange.webp',
      imageAlt: 'Besi Wide Flange Kencana Bentang Panjang'
    },
    {
      id: 'showcase-2',
      badge: 'Presisi H-Beam',
      title: 'Geometri Penampang H & I Presisi Tinggi',
      description:
        'Profil berpenampang simetris mereduksi defleksi lentur dan getaran pada gedung bertingkat, gudang, dan jembatan.',
      image: '/assets/struktural/showcase-wide-flange.webp',
      imageAlt: 'Geometri Besi Wide Flange Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Mutu SNI',
      title: 'Material Baja Konstruksi Mutu Standard SNI',
      description:
        'Diproduksi dengan toleransi presisi dan komposisi kimia terstandar nasional untuk menjamin keamanan struktural bangunan bertingkat.',
      image: '/assets/struktural/showcase-wide-flange.webp',
      imageAlt: 'Profil Besi Wide Flange Kencana'
    }
  ]

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    keyMetrics,
    wfTable,
    wfDimensionGroups,
    specDetails,
    showcaseItems,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}


