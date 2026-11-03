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

export const useKr9Product = () => {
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
    { label: 'Lebar Efektif', value: '680 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Custom' },
  ]

  // Parameter specifications (clean typography matching standard roofing products)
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
    }
  ]

  // 3-Column Showcase Cards matching Excel & RoofingIntroSection
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Tampungan area atap rapat',
      image: '/assets/roofing-walling/atap/kr9-card-tampungan-clean.png',
      imageAlt: 'Atap KR9 680 Kencana'
    },
    {
      id: 'showcase-2',
      title: 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/kr9-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlapping KR9 680 Kencana'
    },
    {
      id: 'showcase-3',
      title: 'Daya alir optimal',
      image: '/assets/roofing-walling/atap/kr9-card-dayaalir-clean.png',
      imageAlt: 'Aplikasi KR9 680 Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  // Features matching live site (Group-48096688-1-scaled.png)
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
      title: 'Tahan Karat',
      description:
        'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Ukuran sesuai permintaan',
      description:
        'Jarak dan panjang sesuai pesanan',
      icon: '/assets/img/icon/width 1.png'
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
      title: 'Daya tampung air lebih besar',
      description:
        'Aliran pembuangan limpasan air hujan lebih optimal',
      icon: '/assets/img/icon/rain (3) 1.png'
    }
  ]

  // Modular types list (KR9 680, KR10 760, KR12 930)
  const typesList: RoofingTypeItem[] = [
    {
      name: 'KR9 680',
      code: 'KR-9-680',
      lebarEfektif: '680 mm',
      tinggiGelombang: '25 mm',
      technicalImage: '/assets/roofing-walling/atap/kr9-680-tech.png',
      route: '/detail-produk-roofing-wailing-atap-kr9-680-kr10-760-kr12-930',
      aplikasi:
        'Atap hunian perumahan, ruko, garasi carport, shelter fasilitas umum, dan kanopi minimalis modern.'
    },
    {
      name: 'KR10 760',
      code: 'KR-10-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '20 mm',
      technicalImage: '/assets/roofing-walling/atap/kr10-760-tech.png',
      route: '/detail-produk-roofing-wailing-atap-kr10-760',
      aplikasi:
        'Bangunan bentangan lebar, gudang komersial, pabrik, dan perumahan sudut landai.'
    },
    {
      name: 'KR12 930',
      code: 'KR-12-930',
      lebarEfektif: '930 mm',
      tinggiGelombang: '15 mm',
      technicalImage: '/assets/roofing-walling/atap/kr12-930-tech.png',
      route: '/detail-produk-roofing-wailing-atap-kr12-930',
      aplikasi:
        'Proyek skala luas industri, kanopi ekstra lebar, dan pergudangan logistik dengan produktivitas perakitan tinggi.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description:
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording tanpa merusak lembaran.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    },
    {
      name: 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description:
        'Peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu ruangan serta meredam suara hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.',
    'Kunci sambungan overlap samping dengan sekrup SDS setiap tumpuan gording reng.',
    'Pastikan alur pengaman sambungan overlap saling menangkup rapat tanpa terpuntir.',
    'Gunakan baut jahit di antara jarak gording untuk memastikan sambungan terkunci sempurna.'
  ]

  const productData = {
    title: 'KR9 680',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-kr9-kr10-kr12.png',
    introBadge: 'KENCANA Multi-Rib Series',
    introHeading: 'Solusi Atap 9 Gelombang Rapat untuk Distribusi Aliran Air Hujan Optimal',
    introDescription:
      'Dirancang sebagai solusi atap baja ringan tahan karat dengan profil sembilan gelombang yang lebih rapat untuk membantu mengoptimalkan aliran air hujan. Memberikan perlindungan lebih dengan karakter atap yang kuat dan tegas.',
    sideImage: '/assets/roofing-walling/atap/kr9.png',
    technicalBannerBg: '/assets/roofing-walling/atap/kr9-680-kr10-760-kr12-930-banner.webp',
    technicalBannerText:
      'Dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-KR12-930.png',
    model3dUrl: '/assets/roofing-walling/atap/KR9.glb',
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

