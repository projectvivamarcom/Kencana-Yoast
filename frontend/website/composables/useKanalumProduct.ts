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
    { label: 'Dimensi', value: 'C 100 – C 150' },
    { label: 'Panjang', value: '6 M' },
    { label: 'Ketebalan', value: '1.00 – 2.25 mm' },
    { label: 'Lapisan Pelindung', value: 'AZ 100 (100 gr/m²)' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Kanalum (Kanal C Berat Tahan Karat) KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Baja Berat / Purlin & Gording' },
    { label: 'Bahan Baku', value: 'Baja Struktural Mutu Tinggi Lapis Aluminium-Seng (Hot-Dip AZ 100)' },
    { label: 'Massa Lapisan', value: '100 gram / m² (Zinc-Aluminium Alloy)' },
    { label: 'Standar Mutu', value: 'SNI Terverifikasi untuk Konstruksi Gedung & Gudang' },
    { label: 'Panjang Standar', value: '6.00 Meter' },
    { label: 'Pilihan Dimensi Profil', value: 'C100 (100x26 mm), C120 (120x31 mm), C125 (125x45 mm), C150 (150x50 mm)' },
    { label: 'Pilihan Ketebalan', value: '1.00 | 1.80 | 2.00 | 2.20 | 2.25 mm (#TidakTipuTipu)' },
    { label: 'Keunggulan Efisiensi', value: 'Siap langsung dipasang tanpa perlu proses & biaya cat meni tambahan' },
    { label: 'Fitur Khusus', value: 'Tersedia lubang support/trekstang pabrikasi presisi untuk sambungan tie rod' },
    { label: 'Aplikasi Konstruksi', value: 'Gording atap bentang lebar, tiang kanopi komersial, balok sekunder gudang' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Lebih Praktis Tanpa Cat',
      title: 'Hemat Biaya Proyek & Bebas Repot Pengecatan Meni',
      description:
        'Kanalum KENCANA® telah dilapisi Aluminium-Seng Hot-Dip 100 g/m² langsung dari pabrik. Kontraktor dapat menghemat puluhan juta rupiah biaya bahan cat, upah tukang labur meni, dan mempercepat serah terima proyek pergudangan.',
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
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Siap Pasang Tanpa Pengecatan',
      description:
        'Lapisan Aluminium-Seng melindungi profil seutuhnya dari korosi sejak hari pertama tanpa perlu pelapisan primer meni.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-2',
      title: 'Tahan Korosi Ekstrem',
      description:
        'Ideal untuk wilayah pergudangan berkelembapan tinggi, kawasan industri, dan iklim tropis terbuka.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-3',
      title: 'Terdapat Lubang Support (Trekstang)',
      description:
        'Lubang sag rod siap pakai mempercepat penyetelan kelurusan gording atap bentang lebar.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-4',
      title: 'Profil Tebal & Kaku (Hingga 2.25 mm)',
      description:
        'Mampu menahan momen lentur dan beban atap penutup gelombang bentang panjang secara stabil.',
      iconName: 'Activity'
    },
    {
      id: 'feat-5',
      title: 'Hemat Waktu & Tenaga Kerja',
      description:
        'Memangkas durasi fabrikasi di lokasi proyek hingga 30% berkat eliminasi proses pengecatan konvensional.',
      iconName: 'Layers'
    },
    {
      id: 'feat-6',
      title: 'Dimensi Akurat Standar Pabrik',
      description:
        'Diproduksi dengan mesin roll forming canggih berpresisi tinggi untuk kemudahan sambungan portal baja.',
      iconName: 'Award'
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
      name: 'Atap Gelombang Zinium® Kencana',
      subtitle: 'Penutup Atap Industri Bentang Lebar',
      image: '/assets/roofing-walling/atap/ecospan-cutout.png',
      badge: 'Roof Sheet',
      description: 'Penutup atap bentang lebar seperti Ecospan, Ecotrim, dan Airclad yang terpasang di atas gording kanalum.',
      specs: [
        { label: 'Lapisan', value: 'Zinium® AZ150' },
        { label: 'Garansi', value: 'Resmi Kencana' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan balok rafter baja Wide Flange (WF) atau portal utama telah terpasang stabil dan terikat bracing.',
    'Pasang plat siku gording (cleat) pada sayap atas balok WF sesuai jarak sumbu gording yang direncanakan.',
    'Angkat profil Kanalum KENCANA® dan posisikan di atas cleat, pastikan lubang support trekstang berada pada orientasi yang benar.',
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
    introBadge: 'PENGGANTI CNP BAJA KONVENSIONAL LAPIS ZINIUM® AZ 100',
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
