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

export const useNokGentengProduct = () => {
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
    { label: 'Lebar Profil', value: '230 mm' },
    { label: 'Tinggi Profil', value: '30 mm' },
    { label: 'Panjang', value: '3 m' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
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
      badge: 'Genteng Metal Match',
      title: 'Dirancang Khusus Menutup Puncak Atap Genteng Metal',
      description:
        'Bentuk sudut dan sayap nok yang disesuaikan secara akurat dengan kemiringan atap genteng metal, memberikan kerapatan sempurna pada pertemuan puncak serta jurai luar bangunan hunian.',
      image: '/assets/roofing-walling/aksesoris/nok-genteng-showcase-card1.webp',
      imageAlt: 'Nok Genteng Kencana Profil Memanjang 3D'
    },
    {
      id: 'showcase-2',
      badge: 'Weatherproof Shield',
      title: 'Perlindungan Total dari Tempias Air Hujan & Debu',
      description:
        'Mencegah air hujan angin menerobos ke bagian bawah rangka atap sekaligus mempercantik garis estetika arsitektur mahkota atap bangunan Anda.',
      image: '/assets/roofing-walling/aksesoris/nok-genteng-showcase-card2.webp',
      imageAlt: 'Elevasi Puncak Nok Genteng Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Metal Tile Fit',
      title: 'Harmoni Sempurna dengan Genteng Metal Kencana',
      description:
        'Menyatu rapi dengan garis lekuk genteng metal menghadirkan mahkota atap hunian yang kokoh, elegan, dan tahan bocor seumur bangunan.',
      image: '/assets/roofing-walling/aksesoris/nok-genteng-showcase-card3.webp',
      imageAlt: 'Detail Flange Lekukan Nok Genteng Kencana'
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
      name: 'Nok Genteng Polos / Color Coated (3M)',
      code: 'NOK-GTG-CLR-3M',
      lebarEfektif: '230 mm',
      tinggiGelombang: '30 mm',
      aplikasi: 'Panjang 3 Meter — Cocok untuk genteng metal tipe Klasik dan finishing warna halus mengkilap.'
    },
    {
      name: 'Nok Genteng Berpasir / Rocky (3M)',
      code: 'NOK-GTG-RCK-3M',
      lebarEfektif: '230 mm',
      tinggiGelombang: '30 mm',
      aplikasi: 'Panjang 3 Meter — Dilengkapi taburan pasir batu alam alami, serasi untuk Genteng Rocky dan Cakra Berpasir.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Genteng Klasik Kencana',
      subtitle: 'Genteng Metal Ringan 1/10 Genteng Beton',
      image: '/assets/roofing-walling/genteng/genteng-klasik.png',
      badge: 'Classic Match',
      description:
        'Genteng metal tradisional dengan profil gelombang anggun dan bobot ekstra ringan.',
      specs: [
        { label: 'Lebar Efektif', value: '800 mm' },
        { label: 'Material', value: 'Zinium AZ100' }
      ]
    },
    {
      name: 'Genteng Rocky Kencana',
      subtitle: 'Genteng Metal Taburan Pasir Batu Alam',
      image: '/assets/roofing-walling/genteng/genteng-rocky.png',
      badge: 'Rocky Match',
      description:
        'Genteng metal berpasir alami peredam bising hujan lebat dan penahan panas surya.',
      specs: [
        { label: 'Finishing', value: 'Natural Stone Granules' },
        { label: 'Lebar Efektif', value: '800 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Baut pengikat nok pada reng baja ringan dengan ring washer karet EPDM elastis anti bocor.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan bidang atap genteng metal sudah terpasang rapi dan rata pada garis bubungan puncak serta jurai luar.',
    'Posisikan Nok Genteng di atas puncak pertemuan genteng dengan sayap menutupi kedua sisi genteng secara simetris.',
    'Berikan overlapping sambungan antar-nok minimal 150 mm.',
    'Ikat nok ke rangka reng baja ringan menggunakan baut SDS Kencana ber-ring EPDM pada kedua sisi sayap secara teratur.',
    'Periksa kembali seluruh sambungan nok agar rapat, kokoh, dan rapi sepanjang garis puncak bubungan.'
  ]

  const productData = {
    title: 'Nok Genteng',
    category: 'Roofing & Walling',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-genteng.jpg',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: 'Nok Genteng Metal Penutup Puncak Bubungan Rapi, Presisi & Kedap Air',
    introDescription:
      'Nok Genteng KENCANA adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap dan jurai luar genteng metal. Didesain secara presisi mengikuti geometri atap genteng metal Kencana, nok ini melindungi bangunan dari tempias air hujan, debu, dan hewan kecil. Terbuat dari baja lapis Zinium bersertifikasi SNI 4096:2007 yang tahan karat puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-genteng.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-genteng.webp',
    technicalBannerText:
      'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-genteng.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Genteng.glb',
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

