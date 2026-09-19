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

export const useCnpBajaHitamProduct = () => {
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
    { label: 'Standar Mutu', value: 'SNI 4096:2007' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'CNP Baja Hitam KENCANA®' },
    { label: 'Kategori Produk', value: 'Struktural / Rangka Baja Berat / CNP Kanal Purlin' },
    { label: 'Bahan Baku', value: 'Baja Karbon Struktural (Mild Steel) Berkekuatan Tinggi Standar SNI' },
    { label: 'Bentuk Penampang', value: 'Kanal C Lip Channel dengan Lekukan Bibir Pengaku' },
    { label: 'Panjang Standar', value: '6.00 Meter' },
    { label: 'Varian Dimensi', value: 'C100 (100x50 mm), C125 (125x50 mm), C150 (150x50/65 mm), C200 (200x75 mm)' },
    { label: 'Pilihan Ketebalan', value: '1.20 | 1.60 | 2.00 | 2.30 | 3.20 mm (#TidakTipuTipu)' },
    { label: 'Fitur Khusus', value: 'Tersedia lubang support/trekstang pabrikasi presisi untuk kemudahan instalasi baut' },
    { label: 'Karakteristik', value: 'Daya dukung beban aksial & lentur sangat tinggi, mudah dilas & disambung baut' },
    { label: 'Aplikasi Utama', value: 'Gording atap bentang lebar, dinding pembungkus (cladding), balok sekunder, tiang kanopi' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Lubang Trekstang',
      title: 'Dilengkapi Lubang Trekstang Pabrikasi Presisi',
      description:
        'CNP Baja Hitam KENCANA® diproduksi dengan opsi lubang trekstang bawaan pabrik, meniadakan pekerjaan bor manual di ketinggian yang berisiko dan memakan waktu lama.',
      image: '/assets/struktural/spek-kanalum.png',
      imageAlt: 'Diagram Dimensi CNP Baja Hitam Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Struktur Industri',
      title: 'Daya Dukung Beban Berat Konstruksi Pergudangan',
      description:
        'Kekakuan penampang dan ketebalan baja mild steel hingga 3.20 mm memastikan keamanan gording atap dalam menahan beban atap industri, angin badai, serta beban instalasi mekanikal.',
      image: '/assets/struktural/prod-sub-cnp-baja.webp',
      imageAlt: 'CNP Baja Hitam Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Tersedia Lubang Support',
      description:
        'Lubang trekstang presisi mempermudah pemasangan tie rod bracing dan baut sambungan secara rapi.',
      iconName: 'CheckCircle2'
    },
    {
      id: 'feat-2',
      title: 'Kekuatan Struktural Tinggi',
      description:
        'Material baja karbon kokoh sanggup menopang bentang atap lebar gedung olahraga, pabrik, dan gudang logistik.',
      iconName: 'Activity'
    },
    {
      id: 'feat-3',
      title: 'Fleksibilitas Desain Konstruksi',
      description:
        'Dapat dirangkai ganda (box profile) untuk kolom tiang kanopi dan balok lintang bentang panjang.',
      iconName: 'Layers'
    },
    {
      id: 'feat-4',
      title: 'Mudah Dipotong & Dilas',
      description:
        'Material mild steel memiliki weldability tinggi yang memudahkan penyambungan las di workshop maupun di lapangan.',
      iconName: 'Flame'
    },
    {
      id: 'feat-5',
      title: 'Standar SNI Resmi',
      description:
        'Toleransi dimensi, kelurusan sudut, dan ketebalan material memenuhi spesifikasi standar konstruksi baja nasional.',
      iconName: 'Award'
    },
    {
      id: 'feat-6',
      title: 'Pilihan Dimensi Lengkap',
      description:
        'Tersedia mulai dari ukuran profil C100 hingga C200 dengan berbagai ketebalan untuk optimasi budget struktur.',
      iconName: 'ShieldCheck'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'CNP 100 (1.20 - 2.00 mm)',
      code: 'CNP-100',
      lebarEfektif: 'Tinggi 100 mm | Sayap 50 mm',
      tinggiGelombang: 'Bibir 20 mm',
      aplikasi: 'Panjang 6 Meter — Gording rangka atap bentang 4-6 meter dan dinding partisi industri.'
    },
    {
      name: 'CNP 125 (1.60 - 2.30 mm)',
      code: 'CNP-125',
      lebarEfektif: 'Tinggi 125 mm | Sayap 50 mm',
      tinggiGelombang: 'Bibir 20 mm',
      aplikasi: 'Panjang 6 Meter — Gording bentang 6-8 meter untuk gedung sekolah, kanopi parkir, dan ruko industri.'
    },
    {
      name: 'CNP 150 Heavy Duty (2.00 - 3.20 mm)',
      code: 'CNP-150-HD',
      lebarEfektif: 'Tinggi 150 mm | Sayap 50/65 mm',
      tinggiGelombang: 'Bibir 20 mm',
      aplikasi: 'Panjang 6 Meter — Pergudangan bentang besar, hanggar bandara, dan pabrik berbeban berat.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Sag Rod (Trekstang)',
      subtitle: 'Batang Pengaku Tarik Sumbu Gording',
      image: '/assets/pendukung/baut.webp',
      badge: 'Bracing',
      description: 'Batang pengikat tarik untuk menjaga kelurusan sumbu lemah profil CNP gording.',
      specs: [
        { label: 'Finishing', value: 'Baja Ulir Presisi' },
        { label: 'Fungsi', value: 'Tie Rod Anti Defleksi' }
      ]
    },
    {
      name: 'Balok Wide Flange (WF)',
      subtitle: 'Portal Rangka Struktur Baja Utama',
      image: '/assets/struktural/prod-sub-wide-flange.webp',
      badge: 'Portal Frame',
      description: 'Struktur rangka portal utama tempat dudukan CNP bertumpu dan diikat plat cleat.',
      specs: [
        { label: 'Standar', value: 'SNI Struktural' },
        { label: 'Tipe', value: 'I-Beam / WF' }
      ]
    },
    {
      name: 'Baut Mur High Tensile Grade 8.8',
      subtitle: 'Baut Struktural Torsi Pengencangan Tinggi',
      image: '/assets/pendukung/baut.webp',
      badge: 'Fastener',
      description: 'Baut struktural kuat tarik tinggi untuk mengikat profil CNP ke plat kupingan WF.',
      specs: [
        { label: 'Grade', value: 'Grade 8.8 High Tensile' },
        { label: 'Aplikasi', value: 'Sambungan Konstruksi Baja' }
      ]
    },
    {
      name: 'Cat Primer Meni Anti Karat',
      subtitle: 'Pelindung Oksidasi Mild Steel Hitam',
      image: '/assets/struktural/card-terkait-kanalum.png',
      badge: 'Anti-Rust',
      description: 'Lapisan pelindung dasar untuk mencegah oksidasi pada permukaan mild steel hitam.',
      specs: [
        { label: 'Bahan', value: 'Zinc Chromate Primer' },
        { label: 'Warna', value: 'Abu-Abu / Merah Meni' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan seluruh permukaan CNP telah dilapisi cat dasar primer meni sebelum erection dimulai.',
    'Pasang plat kupingan gording (cleat) pada sayap atas balok rafter WF sesuai jarak modul desain.',
    'Posisikan CNP Baja Hitam KENCANA® di atas plat cleat dan pastikan arah lubang trekstang sejajar.',
    'Kencangkan baut pengikat gording ke cleat dengan torsi pengencangan standar konstruksi.',
    'Pasang batang trekstang melalui lubang support dan kencangkan mur hingga gording benar-benar lurus waterpass.'
  ]

  const productData = {
    title: 'CNP Baja Hitam',
    category: 'CNP Baja',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Rangka Baja Berat',
    subCategoryUrl: '/produk-sub-struktural-rangka-baja-berat',
    heroBgImage: '/assets/struktural/exp-kanalum-praktis.jpg',
    introBadge: 'PROFIL C STRUKTURAL DENGAN LUBANG TREKSTANG PRESISI',
    introHeading: 'CNP Baja',
    introDescription:
      'CNP Baja Hitam KENCANA hadir sebagai solusi baja berat berprofil C untuk berbagai kebutuhan konstruksi, dilengkapi lubang trekstang agar pemasangan lebih praktis dan efisien.',
    sideImage: '/assets/struktural/prod-cnp-baja-clean.png',
    horizontalProductImage: '/assets/struktural/prod-cnp-baja-clean.png',
    technicalBannerBg: '/assets/struktural/exp-kanalum-praktis.jpg',
    technicalBannerText:
      'Dapat dibentuk menjadi berbagai bentuk konstruksi atap',
    technicalDrawingImage: '/assets/struktural/spek-kanalum.png',
    model3dUrl: '/assets/struktural/Kanal-C.glb',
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
