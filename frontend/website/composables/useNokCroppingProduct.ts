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

export const useNokCroppingProduct = () => {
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

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Profil', value: '385 mm' },
    { label: 'Tinggi Profil', value: '105 mm' },
    { label: 'Panjang', value: '6 m, dan bisa custom' },
    { label: 'Ketebalan', value: '0.25 - 0.35 mm' },
  ]

  // Parameter specifications (right side beside 3D viewer)
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G550',
      entries: [
        { value: 'Zinium® G550', sublabel: 'Tegangan leleh minimum 5500 kg/cm2' },
        { value: 'Zinium® G300', sublabel: 'untuk produk Nok berwarna' }
      ]
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Precision Cropping Fit',
      title: 'Profil Lekukan Cropping Pas Menutup Puncak Atap Gelombang',
      description:
        'Didesain presisi dengan lekukan cropping yang mengikuti kontur puncak lembaran atap, menutup sempurna ruang celah dari terpaan angin badai dan tempias air hujan deras.',
      image: '/assets/roofing-walling/aksesoris/nok-cropping-showcase-card1.webp',
      imageAlt: 'Nok Cropping Kencana Profil Presisi 3D'
    },
    {
      id: 'showcase-2',
      badge: 'Heavy Duty Protection',
      title: 'Baja Lapis Zinium AZ100 Tahan Karat & Bebas Korosi',
      description:
        'Terbuat dari material baja paduan seng-aluminium Zinium berkualitas tinggi yang tahan terhadap paparan cuaca tropis ekstrem, panas matahari, dan asam air hujan.',
      image: '/assets/roofing-walling/aksesoris/nok-cropping-showcase-card2.webp',
      imageAlt: 'Detail Sudut Puncak Nok Cropping Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Contour Interlock',
      title: 'Kerapatan Maksimal Menyesuaikan Gelombang Atap',
      description:
        'Menutup sempurna celah gelombang atap seng/baja ringan sehingga bebas dari tempias angin kencang dan rembesan air.',
      image: '/assets/roofing-walling/aksesoris/nok-cropping-showcase-card3.webp',
      imageAlt: 'Lekukan Cropping Puncak Nok Cropping Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Material berkualitas tinggi',
      description:
        'Terbuat dari baja ringan Bj. LAS G550 dengan kekuatan tarik minimal 550 MPa, memberikan daya tahan ekstra terhadap beban dan benturan.',
      iconName: 'coil (1) 1.png'
    },
    {
      id: 'feat-2',
      title: 'Ringan & Mudah Dipasang',
      description:
        'Bobot yang ringan memudahkan pemasangan serta mengurangi beban pada struktur rangka atap.',
      iconName: 'fabric 1.png'
    },
    {
      id: 'feat-3',
      title: 'Presisi & Hasil Rapi',
      description:
        'Diproduksi dengan teknologi modern untuk hasil yang presisi, rapi',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tahan Cuaca Ekstrem',
      description:
        'Dirancang untuk menghadapi panas terik, hujan deras, dan kelembapan tinggi tanpa mengurangi kualitas dan daya tahannya.',
      iconName: 'weather-warning 1.png'
    },
    {
      id: 'feat-5',
      title: 'Tampilan Estetik',
      description:
        'Menambah kesan elegan pada atap rumah Anda',
      iconName: 'star 1.png'
    },
    {
      id: 'feat-6',
      title: 'Tahan karat',
      description:
        'Dilengkapi dengan pelapis aluminium seng yang melindungi dari korosi.',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Nok Cropping Standar 6M',
      code: 'NOK-CRP-385-6M',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: 'Panjang 6 meter — Ukuran standar ideal untuk pabrik, gudang, dan bangunan industri bentang luas.'
    },
    {
      name: 'Nok Cropping Custom Length',
      code: 'NOK-CRP-385-CST',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: 'Panjang sesuai kebutuhan proyek — Meminimalkan sisa potongan pada bangunan ruko, kanopi, dan hunian.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Sekrup pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas dan anti bocor.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    },
    {
      name: 'Flashing Penutup Kencana',
      subtitle: 'Plat Penutup Sudut & Dinding Samping',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Corner Seal',
      description:
        'Komponen pelindung sisi pinggir dan perbatasan antara dinding dengan ujung nok cropping.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Panjang', value: 'Custom Sesuai Kebutuhan' }
      ]
    },
    {
      name: 'Atap Ecospan Kencana',
      subtitle: 'Atap Gelombang Industri Populer',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Matching Roof',
      description:
        'Profil atap gelombang simetris lebar 1000 mm yang sangat cocok dipadukan dengan Nok Cropping.',
      specs: [
        { label: 'Lebar Efektif', value: '1000 mm' },
        { label: 'Tinggi Gelombang', value: '25 mm' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan seluruh lembaran atap terpasang rapi dan rata pada garis puncak bubungan rangka baja ringan.',
    'Posisikan Nok Cropping di atas puncak atap dengan lekukan sayap nok menutupi gelombang puncak lembaran atap secara presisi.',
    'Berikan jarak overlap sambungan antar-nok minimal 200 mm untuk mencegah penetrasi air hujan angin.',
    'Ikat nok pada puncak gelombang atap menggunakan baut SDS Kencana ber-ring karet EPDM tanpa mengencangkan berlebih agar karet tidak retak.',
    'Gunakan sealing tape atau silicone sealant pada titik pertemuan overlap bila diperlukan untuk perlindungan ekstra di area berangin kencang.'
  ]

  const productData = {
    title: 'Nok Cropping',
    category: 'Roofing & Walling',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-cropping.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: 'Nok Cropping Penutup Puncak Atap Presisi Anti Bocor Berstandar SNI',
    introDescription:
      'Nok Cropping KENCANA adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak bubungan atap. Dibuat dengan profil lekukan cropping yang pas untuk lembaran atap bergelombang, nok ini melindungi bangunan secara maksimal dari tempias air hujan, debu jalanan, serta gangguan hewan kecil. Diproduksi dari baja lapis Zinium bersertifikasi SNI 4096:2007 yang tahan korosi puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-cropping.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-cropping.png',
    technicalBannerText:
      'Menutup celah di puncak atap secara presisi, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-cropping.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Cropping.glb',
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

