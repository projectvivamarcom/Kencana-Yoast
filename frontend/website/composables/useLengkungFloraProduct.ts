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

export const useLengkungFloraProduct = () => {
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

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '750 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.35 mm' },
    { label: 'Panjang', value: '1 m' },
    { label: 'Dimensi Standar', value: '500 x 300 x 200 mm' },
  ]

  // Parameter specifications (clean typography matching mockup)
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
      label: 'Panjang Max',
      value: '12 Meter',
      sublabel: '*tebal > 0.35 mm'
    },
    {
      label: 'Sudut Kemiringan',
      value: '5° Maksimal 60°'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ]

  // 3-Column Showcase Cards matching Excel & RoofingIntroSection
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Arsitektur Lengkung Elegan & Presisi',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-tampungan-clean.png',
      imageAlt: 'Atap Lengkung Flora Kencana'
    },
    {
      id: 'showcase-2',
      title: 'Sambungan Overlap Rapat & Kedap Air',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlap Lengkung Flora Kencana'
    },
    {
      id: 'showcase-3',
      title: 'Daya Alir Optimal Bebas Genangan',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Lengkung Flora Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Ketahanan Super',
      description:
        'Terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Sistem Tali Air Pengaman',
      description:
        'Desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap',
      iconName: 'stack 1.png'
    },
    {
      id: 'feat-3',
      title: 'Pilihan Warna Beragam',
      description:
        'Hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan Anda',
      iconName: 'art 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tahan karat',
      description:
        'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      iconName: 'benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: 'Bisa dilengkung dengan sudut sesuai pesanan',
      description:
        'Fleksibilitas radius dan sudut lengkungan presisi sesuai kebutuhan arsitektural proyek',
      iconName: 'corner 1.png'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Atap Lengkung Flora 750',
      code: 'FLORA-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '20 mm (Motif Bunga)',
      aplikasi:
        'Kanopi carport rumah tinggal, teras hunian tropis, gazebo taman, paviliun kafe, dan selasar bangunan komersial.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description:
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada rangka kanopi tanpa rembesan air.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan rangka kanopi atau teras telah terpasang lurus dan kokoh sesuai bidang rencana.',
    'Pasang lembaran Atap Lengkung Flora pertama tegak lurus dengan garis tirisan kanopi.',
    'Kunci lembaran pada puncak rusuk menggunakan sekrup SDS Kencana ber-ring washer karet EPDM.',
    'Lanjutkan pemasangan lembaran berikutnya dengan memastikan sayap tumpangan saling mengait rapi.'
  ]

  const productData = {
    title: 'Atap Lengkung Flora',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-lengkung-flora.webp',
    introBadge: 'KENCANA Ornamental Flora Series',
    introHeading: 'Atap Kanopi dengan Bentuk Profil Bunga yang Menjadikan Fasad Lebih Elegan',
    introDescription:
      'Menggabungkan fungsi perlindungan dan nilai estetika melalui atap baja ringan berbentuk lengkung. Desain kelopak yang khas memberikan karakter visual yang elegan sekaligus memperkaya tampilan arsitektur bangunan.',
    sideImage: '/assets/roofing-walling/atap/lengkung-flora.png',
    technicalBannerBg: '/assets/roofing-walling/atap/atap-lengkung-flora-banner.webp',
    technicalBannerText:
      'Atap kanopi dengan bentuk profil bunga yang menjadikan atap kanopi lebih elegan dan modern.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-atap-lengkung-flora.png',
    model3dUrl: '/assets/roofing-walling/atap/Flora.glb',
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

