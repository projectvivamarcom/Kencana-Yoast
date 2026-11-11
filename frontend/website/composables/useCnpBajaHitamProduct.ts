import { getNeutralColorSwatches } from '~/composables/useRoofingColors'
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
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'ProdukTerkait', label: 'Produk Terkait' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getNeutralColorSwatches()

  // Key metrics 4-column bar matching live site
  const keyMetrics: RoofingMetric[] = [
    { label: 'Dimensi Profil', value: 'C100 s/d C150' },
    { label: 'Ketebalan', value: '1.75 – 2.50 mm' },
    { label: 'Panjang', value: '6 Meter' },
    { label: 'Bahan', value: 'Baja Hitam' }
  ]

  // Parameter specifications (right side beside 3D viewer)
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Bahan',
      value: 'Baja Hitam (CNP Hitam)'
    },
    {
      label: 'Ketebalan',
      value: '1.75 | 1.80 | 2.00 | 2.20 | 2.25 | 2.30 | 2.50 mm'
    },
    {
      label: 'Profil Dimensi',
      value: 'C100 (100×30×15), C120 (100×50×20), C125 (125×50×20), C150 (150×50×20) mm'
    },
    {
      label: 'Panjang',
      value: '6 Meter'
    },
    {
      label: 'SNI Standar',
      value: 'SNI 07-0052'
    }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Lubang Trekstang',
      title: 'Detail profil presisi',
      description:
        'CNP Baja Hitam KENCANA diproduksi dengan opsi lubang trekstang bawaan pabrik, meniadakan pekerjaan bor manual di ketinggian yang berisiko dan memakan waktu lama.',
      image: '/assets/struktural/showcase-cnp-baja-lubang-trekstang.webp',
      imageAlt: 'Dilengkapi Lubang Trekstang Pabrikasi Presisi CNP Baja Hitam KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Struktur Industri',
      title: 'Kokoh dan tahan tekan',
      description:
        'Kekakuan penampang dan ketebalan baja mild steel hingga 3.20 mm memastikan keamanan gording atap dalam menahan beban atap industri, angin badai, serta beban instalasi mekanikal.',
      image: '/assets/struktural/showcase-cnp-baja-beban-berat.webp',
      imageAlt: 'Daya Dukung Beban Berat Konstruksi Pergudangan CNP Baja Hitam KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Profil C Presisi',
      title: 'Daya dukung tinggi',
      description:
        'Baja profil C cold-formed berkualitas tinggi untuk aplikasi gording atap dan balok dinding pergudangan.',
      image: '/assets/struktural/showcase-cnp-baja-profil-c.webp',
      imageAlt: 'Profil Gording C-Channel Kokoh & Tahan Tekan CNP Baja Hitam KENCANA',
      fit: 'cover'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Pemasangan lebih praktis & cepat',
      description: 'Pemasangan mudah dan mempercepat waktu pengerjaan',
      iconName: 'practice 1.png'
    },
    {
      id: 'feat-2',
      title: 'Ekonomis',
      description: 'Karena minim perawatan',
      iconName: 'benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: 'Tidak perlu dicat',
      description: 'karena sudah dilapisi oleh Aluminium-Seng 100 gram/M2',
      iconName: 'paint 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tahan Karat',
      description: 'Memakai bahan yang berkualitas',
      iconName: 'benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: 'Terdapat lubang support',
      description: 'Untuk pemasangan baut dan trestang (by request)',
      iconName: 'hole 1.png'
    },
    {
      id: 'feat-6',
      title: 'Dapat dilas seperti CNP Konvensional',
      description: 'Memudahkan fabrikasi di lapangan sesuai metode konvensional',
      iconName: 'welding-mask 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: 'Sudah memenuhi standart SII',
      description: 'Untuk ukuran C150 dan C120',
      iconName: 'certificate 1.png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'CNP 100 (100×30×15 mm)',
      code: 'CNP-100',
      lebarEfektif: 'Tinggi 100 mm | Sayap 30 mm',
      tinggiGelombang: 'Bibir 15 mm',
      aplikasi: 'Panjang 6 Meter — Gording atap bentang pendek dan rangka dinding.'
    },
    {
      name: 'CNP 120 (100×50×20 mm)',
      code: 'CNP-120',
      lebarEfektif: 'Tinggi 100 mm | Sayap 50 mm',
      tinggiGelombang: 'Bibir 20 mm',
      aplikasi: 'Panjang 6 Meter — Gording sayap lebar untuk kanopi dan gedung industri.'
    },
    {
      name: 'CNP 125 (125×50×20 mm)',
      code: 'CNP-125',
      lebarEfektif: 'Tinggi 125 mm | Sayap 50 mm',
      tinggiGelombang: 'Bibir 20 mm',
      aplikasi: 'Panjang 6 Meter — Gording bentang menengah untuk ruko dan pergudangan.'
    },
    {
      name: 'CNP 150 (150×50×20 mm)',
      code: 'CNP-150',
      lebarEfektif: 'Tinggi 150 mm | Sayap 50 mm',
      tinggiGelombang: 'Bibir 20 mm',
      aplikasi: 'Panjang 6 Meter — Struktur utama gording pergudangan bentang lebar dan pabrik.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Sag Rod (Trekstang)',
      subtitle: 'Batang Pengaku Tarik Sumbu Gording',
      image: '/images/products/para-para/acc-trod-clean.png',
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
      image: '/assets/pendukung/baut_sds_hex_hd.png',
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
      image: '/assets/greenhouse/acc-kawat-las.webp',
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
    'Posisikan CNP Baja Hitam KENCANA di atas plat cleat dan pastikan arah lubang trekstang sejajar.',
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
    heroBgImage: '/assets/struktural/hero-cnp-baja-hitam.webp',
    introBadge: 'Profil C Struktural dengan Lubang Trekstang Presisi',
    introHeading: 'CNP Baja',
    introDescription:
      'CNP Baja Hitam KENCANA hadir sebagai solusi baja berat berprofil C untuk berbagai kebutuhan konstruksi, dilengkapi lubang trekstang agar pemasangan lebih praktis dan efisien.',
    sideImage: '/assets/struktural/prod-cnp-baja-clean.png',
    horizontalProductImage: '/assets/struktural/prod-cnp-baja-clean.png',
    technicalBannerBg: '/assets/struktural/exp-kanalum-praktis.jpg',
    technicalBannerText:
      'Dapat dibentuk disesuaikan dengan berbagai kebutuhan konstruksi atap.',
    technicalDrawingImage: '/assets/struktural/spek-cnp-baja-hitam.png',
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
