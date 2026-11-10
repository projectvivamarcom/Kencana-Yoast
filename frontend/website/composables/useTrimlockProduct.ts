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

export const useTrimlockProduct = () => {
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
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Tinggi Gelombang', value: '30 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.70 mm' },
    { label: 'Panjang', value: 'Custom' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Bahan',
      value: 'Zinium, Zincalume, Colorbond, Kirana, & Perisai'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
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

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Tampungan area atap lebih luas',
      image: '/assets/roofing-walling/atap/trimlock-showcase-card1.webp',
      imageAlt: 'Atap Trimlock Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: 'Pengikat kuat dan ketahanan tinggi',
      image: '/assets/roofing-walling/atap/trimlock-showcase-card2.webp',
      imageAlt: 'Pengikat kuat dan ketahanan tinggi Trimlock Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: 'Daya alir optimal',
      image: '/assets/roofing-walling/atap/trimlock-showcase-card3.webp',
      imageAlt: 'Daya Alir Trimlock Kencana',
      fit: 'cover'
    }
  ]

  // Features matching live site (Group-48096728-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Sesuai untuk bentangan lebar',
      description:
        'Sesuai untuk bangunan dengan bentangan lebar dan landai (sudut kecil)',
      icon: '/assets/img/icon/warehouse 1.png'
    },
    {
      id: 'feat-2',
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-3',
      title: 'Pemasangan mudah',
      description:
        'Pemasangan cepat, mudah dan efisien',
      icon: '/assets/img/icon/setting 1.png'
    },
    {
      id: 'feat-4',
      title: 'Sistem tumpangan',
      description:
        'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      icon: '/assets/img/icon/Union-1.png'
    },
    {
      id: 'feat-5',
      title: 'Fasilitas Roll On Site (ROS)',
      description:
        '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    },
    {
      id: 'feat-6',
      title: 'Tahan karat',
      description:
        'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: 'Menahan beban angin yang cukup kuat',
      description:
        'Sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.',
      icon: '/assets/img/icon/wind-shield 1.png'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Trimlock 760',
      code: 'TRIMLOCK-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '30 mm',
      aplikasi:
        'Bangunan industri bentang lebar, pabrik manufaktur, gudang logistik, dan fasilitas komersial.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: 'Sekrup Pengikat Klip ke Gording',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Coated',
      description:
        'Sekrup pengebor mandiri bersertifikasi dengan lapisan anti karat Ruspert untuk mengikat klip Trimlock ke purlin gording.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 20 mm / 50 mm' },
        { label: 'Lapisan', value: 'Ruspert Anti Karat Tropis' }
      ]
    },
    {
      name: 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description:
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan pabrik serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pasang klip pengunci Trimlock pertama pada gording dengan jarak presisi menggunakan sekrup SDS.',
    'Posisikan lembaran Trimlock pertama dan tekan rusuk atap ke klip pengunci hingga terdengar bunyi klik rapat.',
    'Kaitkan lembaran berikutnya pada rusuk tumpangan dan jepit secara seragam dari ujung bubungan menuju talang air.',
    'Periksa kelurusan garis sambungan dan kekencangan klip pengikat sepanjang bentang atap.'
  ]

  const productData = {
    title: 'Trimlock',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-trimlock.webp',
    introBadge: 'KENCANA Concealed Boltless Series',
    introHeading: 'Atap Boltless Sistem Klip Tersembunyi Bebas Pelubangan Baut untuk Perlindungan Maksimal',
    introDescription:
      'Solusi atap baja ringan dengan sistem pengunci tersembunyi yang membantu meminimalkan risiko kebocoran, cocok untuk atap datar bergaya modern minimalis.',
    sideImage: '/assets/roofing-walling/atap/trimlock.png',
    technicalBannerBg: '/assets/roofing-walling/atap/trimlock-banner.webp',
    technicalBannerText:
      'Dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Trimlock.png',
    model3dUrl: '/assets/roofing-walling/atap/Trimlock.glb',
    installationVideoUrl: 'https://youtu.be/iQbOzCHR7A4?si=9u2US4n_euqGNc49'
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

