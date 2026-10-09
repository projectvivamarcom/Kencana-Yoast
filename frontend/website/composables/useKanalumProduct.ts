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

export const useKanalumProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar matching live site
  const keyMetrics: RoofingMetric[] = [
    { label: 'Panjang', value: '6 m' },
    { label: 'Ketebalan', value: '1.00 | 1.80 | 2.00 | 2.20 | 2.25 mm' },
    { label: 'Lapisan', value: 'Hot-Dip 100 gram/m²' },
    { label: 'Dimensi', value: 'C 100 s/d C 150' },
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Kanalum' },
    { label: 'Panjang', value: '6 m' },
    { label: 'Dimensi 1', value: 'C 100 x 30 x 15 mm' },
    { label: 'Dimensi 2', value: 'C 100 x 50 x 20 mm' },
    { label: 'Dimensi 3', value: 'C 125 x 50 x 20 mm' },
    { label: 'Dimensi 4', value: 'C 150 x 50 x 20 mm' },
    { label: 'Ketebalan', value: '1.00 | 1.80 | 2.00 | 2.20 | 2.25 mm' },
    { label: 'Lapisan', value: 'Aluminium - Seng (Hot-Dip) 100 gram/m²' },
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Lebih Praktis Tanpa Cat',
      title: 'Hemat Biaya Proyek & Bebas Repot Pengecatan Meni',
      description:
        'Kanalum KENCANA telah dilapisi Aluminium-Seng Hot-Dip 100 g/m² langsung dari pabrik. Kontraktor dapat menghemat puluhan juta rupiah biaya bahan cat, upah tukang labur meni, dan mempercepat serah terima proyek pergudangan.',
      image: '/assets/struktural/spek-kanalum.png',
      imageAlt: 'Diagram Spesifikasi Kanalum Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Terdapat Lubang Support',
      title: 'Lubang Trekstang Pabrikasi Mempercepat Erection Rangka',
      description:
        'Kanalum dilengkapi lubang presisi untuk pemasangan baut trekstang (sag rod) sehingga teknisi di lapangan tidak perlu repot mengebor satu per satu di ketinggian atap.',
      image: '/assets/struktural/prod-sub-kanalum.webp',
      imageAlt: 'Kanalum C Berat Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Lapisan Anti Karat Hot-Dip',
      title: 'Perlindungan Seng-Aluminium Hot-Dip Tahan Korosi',
      description:
        'Lapisan pelindung paduan Aluminium-Seng 100 g/m² memberikan ketahanan korosi jangka panjang bahkan di lingkungan industri yang korosif.',
      image: '/assets/struktural/prod-kanalum-clean.png',
      imageAlt: 'Profil Kanalum Kencana Bersih'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Ketebalan dan AZ Pasti terjamin',
      description: 'Sesuai UU SNI NO. 8399 2017',
      iconName: 'thickness 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Material G.550 (Tensile Strength)',
      description: 'Sudah memiliki SNI BjLAS 4096:2007/2019',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: 'Profil memiliki rusuk pengaku',
      description: 'Sehingga kekuatan produk lebih kuat dan kokoh',
      iconName: 'silhouette 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Produk sudah mendapatkan rekomendasi HAKI',
      description: 'Desain profil inovatif yang resmi bersertifikat HAKI',
      iconName: 'certificate 1.png'
    },
    {
      id: 'feat-5',
      title: 'Memiliki software MaxiCAD',
      description: 'Untuk perhitungan struktur rangka dan beban',
      iconName: 'software 1.png'
    },
    {
      id: 'feat-6',
      title: 'Memiliki uji kekuatan tarik (Lab)',
      description: 'Teruji laboratorium independen untuk memastikan kekuatan tarik maksimal',
      iconName: 'test-tubes 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: 'Spangle/bunga baja nampak jelas',
      description: 'Kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal',
      iconName: 'pattern-2 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: 'Tahan Karat',
      description: 'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Kanalum C100 (1.00 - 2.00 mm)',
      code: 'KANALUM-C100',
      lebarEfektif: 'Tinggi 100 mm | Sayap 26 mm',
      tinggiGelombang: 'Bibir 12 mm',
      aplikasi: 'Panjang 6 Meter — Gording rangka atap bentang pendek hingga menengah dan kanopi ruko tanpa cat.'
    },
    {
      name: 'Kanalum C125 (1.80 - 2.20 mm)',
      code: 'KANALUM-C125',
      lebarEfektif: 'Tinggi 125 mm | Sayap 45 mm',
      tinggiGelombang: 'Bibir 15 mm',
      aplikasi: 'Panjang 6 Meter — Gording atap pabrik bentang menengah dan tiang kanopi industri dengan sayap 45 mm lapang.'
    },
    {
      name: 'Kanalum C150 Heavy Duty (1.80 - 2.25 mm)',
      code: 'KANALUM-C150-HD',
      lebarEfektif: 'Tinggi 150 mm | Sayap 50 mm',
      tinggiGelombang: 'Bibir 20 mm',
      aplikasi: 'Panjang 6 Meter — Gording atap bentang lebar pergudangan logistik dan hanggar alat berat berdaya pikul beban maksimal.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Sag Rod (Trekstang)',
      subtitle: 'Batang Pengaku Sumbu Lemah Gording',
      image: '/assets/pendukung/baut.webp',
      badge: 'Bracing',
      description: 'Batang besi ulir pengaku gording kanalum untuk menjaga jarak dan kelurusan sumbu purlin.',
      specs: [
        { label: 'Finishing', value: 'Electro Galvanized' },
        { label: 'Aplikasi', value: 'Pengaku Gording' }
      ]
    },
    {
      name: 'Besi Wide Flange (WF)',
      subtitle: 'Balok Rafter Struktural Portal Utama',
      image: '/assets/struktural/prod-sub-wide-flange.webp',
      badge: 'Portal Beam',
      description: 'Balok rafter struktural utama tempat kanalum bertumpu sebagai gording atap gedung.',
      specs: [
        { label: 'Standar', value: 'SNI Struktural' },
        { label: 'Kualitas', value: 'High Tensile Beam' }
      ]
    },
    {
      name: 'Gording Cleat (Plat Siku Dudukan)',
      subtitle: 'Plat Kupingan Baut Sambungan Balok',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Cleat Connector',
      description: 'Plat dudukan sambungan baut antara balok WF portal dan profil kanalum.',
      specs: [
        { label: 'Ketebalan', value: '4.5 - 6.0 mm' },
        { label: 'Tipe', value: 'Plat Siku Bersayap' }
      ]
    },
    {
      name: 'Atap Gelombang Zinium Kencana',
      subtitle: 'Penutup Atap Industri Bentang Lebar',
      image: '/assets/roofing-walling/atap/ecospan-cutout.png',
      badge: 'Roof Sheet',
      description: 'Penutup atap bentang lebar seperti Ecospan, Ecotrim, dan Airclad yang terpasang di atas gording kanalum.',
      specs: [
        { label: 'Lapisan', value: 'Zinium AZ150' },
        { label: 'Garansi', value: 'Resmi Kencana' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan balok rafter baja Wide Flange (WF) atau portal utama telah terpasang stabil dan terikat bracing.',
    'Pasang plat siku gording (cleat) pada sayap atas balok WF sesuai jarak sumbu gording yang direncanakan.',
    'Angkat profil Kanalum KENCANA dan posisikan di atas cleat, pastikan lubang support trekstang berada pada orientasi yang benar.',
    'Kencangkan baut sambungan mutu tinggi antara badan Kanalum dan plat cleat gording.',
    'Pasang batang trekstang (sag rod) melewati lubang support untuk mengunci kelurusan gording sebelum lembaran atap disekrup.'
  ]

  const productData = {
    title: 'Kanalum',
    category: 'Kanalum',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Rangka Baja Berat',
    subCategoryUrl: '/produk-sub-struktural-rangka-baja-berat',
    heroBgImage: '/assets/struktural/exp-kanalum-praktis.jpg',
    introBadge: 'PENGGANTI CNP BAJA KONVENSIONAL LAPIS ZINIUM AZ 100',
    introHeading: 'Kanalum',
    introDescription:
      'Kanalum adalah salah satu pengganti CNP baja konvensional yang sudah dilapisi Aluminium - Seng (Hot-Dip) 100 gram / M2, sehingga tahan karat dan tidak perlu pengecatan lagi.',
    sideImage: '/assets/struktural/prod-kanalum-clean.png',
    horizontalProductImage: '/assets/struktural/prod-kanalum-clean.png',
    technicalBannerBg: '/assets/struktural/exp-kanalum-praktis.jpg',
    technicalBannerText:
      'Pengganti CNP baja konvensional yang sudah dilapisi Aluminium - Seng (Hot-Dip) 100 gram / M2',
    technicalDrawingImage: '/assets/struktural/spek-kanalum.png',
    model3dUrl: '/assets/struktural/Kanalum-C150.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    keyMetrics,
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
