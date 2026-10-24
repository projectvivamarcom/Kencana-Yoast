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
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '760 mm' },
    { label: 'Tinggi Gelombang', value: '30 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // Parameter specifications (pure HTML table)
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
      value: '14 Meter',
      sublabel: '*>14 M dapat menggunakan ROS'
    },
    {
      label: 'Sudut Kemiringan',
      value: '5° Maksimal 60°'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: '',
      sublabel: '*Produk ini dapat dipesan dengan laminasi (alumunium foil) / dengan lapisan pasir',
      sublabelClass: 'mt-2 text-slate-600 text-xs font-normal'
    }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Profil Kunci Tanpa Baut Luar',
      image: '/assets/roofing-walling/atap/trimlock-card-tampungan-clean.png',
      imageAlt: 'Atap Trimlock Kencana'
    },
    {
      id: 'showcase-2',
      title: 'Sambungan Interlocking Rapat Maksimal',
      image: '/assets/roofing-walling/atap/trimlock-card-sambungan-clean.png',
      imageAlt: 'Sambungan Interlocking Trimlock Kencana'
    },
    {
      id: 'showcase-3',
      title: 'Daya Alir Optimal Bebas Genangan',
      image: '/assets/roofing-walling/atap/trimlock-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Trimlock Kencana'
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
      name: 'Self Drilling Screw (SDS) Kencana',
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
    'Pasang klip pengunci Trimlock pertama pada gording dengan jarak presisi menggunakan sekrup SDS Kencana.',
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
      'Trimlock 760 hadir sebagai solusi atap baja ringan modern dengan sistem penguncian tersembunyi (concealed fixing) tanpa pelubangan sekrup tembus pada lembaran. Dilengkapi rusuk gelombang tinggi 30 mm dan lebar efektif 760 mm, Trimlock memberikan kapasitas drainase air hujan optimal untuk bangunan bentang lebar.',
    sideImage: '/assets/roofing-walling/atap/trimlock.png',
    technicalBannerBg: '/assets/roofing-walling/atap/trimlock-banner.webp',
    technicalBannerText:
      'Atap dengan sistem penguncian tersembunyi (concealed fixing) tanpa pelubangan sekrup tembus untuk perlindungan maksimal dari kebocoran.',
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

