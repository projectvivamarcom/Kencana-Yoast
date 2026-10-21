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

export const useNokAtapStandartProduct = () => {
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
    { label: 'Lebar Profil', value: '350 mm' },
    { label: 'Tinggi Profil', value: '120 mm' },
    { label: 'Panjang', value: '4 m' },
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
      badge: 'Universal Apex Protection',
      title: 'Profil Segitiga Universal Fleksibel Segala Sudut Atap',
      description:
        'Dengan bentang sayap 350 mm dan tinggi puncak 120 mm, Nok Standar KENCANA dapat menyesuaikan berbagai sudut kemiringan atap (15° hingga 45°), memberikan penutupan bubungan yang kedap dan serbaguna.',
      image: '/assets/roofing-walling/aksesoris/nok-standart-showcase-card1.webp',
      imageAlt: 'Nok Standar Segitiga Kencana Sudut 3D'
    },
    {
      id: 'showcase-2',
      badge: 'Weather & Dust Barrier',
      title: 'Menutup Celah Puncak dari Air Tempias, Debu & Hama',
      description:
        'Melindungi loteng dan plafon bangunan dari rembesan air hujan lebat disertai angin, sekaligus mencegah serangga dan hewan kecil bersarang di puncak atap.',
      image: '/assets/roofing-walling/aksesoris/nok-standart-showcase-card2.webp',
      imageAlt: 'Profil Kemiringan Puncak Nok Standar Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Zinium Protection',
      title: 'Material Tahan Cuaca Tropis Ekstrem & Tahan Karat',
      description:
        'Lapisan Zinium memberikan perlindungan jangka panjang terhadap karat dan korosi asam hujan di wilayah tropis Indonesia.',
      image: '/assets/roofing-walling/aksesoris/nok-standart-showcase-card3.webp',
      imageAlt: 'Tekstur Permukaan Zinium Nok Standar Kencana'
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
      name: 'Nok Standar 4M (Tebal 0.25 – 0.35 mm)',
      code: 'NOK-STD-350-LGT',
      lebarEfektif: '350 mm',
      tinggiGelombang: '120 mm',
      aplikasi: 'Panjang 4 Meter — Ekonomis dan ideal untuk kanopi, garasi, dan atap rumah tinggal.'
    },
    {
      name: 'Nok Standar 4M Heavy Duty (0.40 – 0.50 mm)',
      code: 'NOK-STD-350-HVY',
      lebarEfektif: '350 mm',
      tinggiGelombang: '120 mm',
      aplikasi: 'Panjang 4 Meter — Ketebalan ekstra untuk pabrik industri, pergudangan, dan gedung bentang lebar.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Atap Ecospan Kencana',
      subtitle: 'Atap Gelombang Industri Populer',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Ideal Match',
      description:
        'Profil atap gelombang simetris 1000 mm yang umum dipadukan dengan Nok Standart.',
      specs: [
        { label: 'Lebar Efektif', value: '1000 mm' },
        { label: 'Material', value: 'Zinium AZ100' }
      ]
    },
    {
      name: 'Atap KR5 750 Kencana',
      subtitle: 'Atap 5 Gelombang Kokoh',
      image: '/assets/roofing-walling/atap/kr5.png',
      badge: 'Popular Choice',
      description:
        'Atap 5 gelombang dengan alur pengaman anti kebocoran tinggi.',
      specs: [
        { label: 'Lebar Efektif', value: '750 mm' },
        { label: 'Tinggi Gelombang', value: '25 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Sekrup pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan kedua lereng atap terpasang rapi dengan celah di puncak tidak melebihi 150 mm.',
    'Letakkan Nok Standart di atas garis puncak atap dengan bentang sayap 350 mm membagi dua lereng secara seimbang.',
    'Berikan jarak overlap sambungan antar-nok minimal 200 mm.',
    'Pasang sekrup SDS Kencana ber-ring karet EPDM pada puncak gelombang atap di kedua sayap nok.',
    'Pastikan seluruh sekrup terpasang rapat dan segel washer EPDM menempel rata tanpa merusak plat nok.'
  ]

  const productData = {
    title: 'Nok Atap Standart',
    category: 'Struktural Atap',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-standart.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: 'Nok Standar Segitiga Universal Penutup Puncak Atap Andal & Kedap Air',
    introDescription:
      'Nok Standar KENCANA adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil. Memiliki bentang sayap lebar 350 mm dengan sudut segitiga universal, nok ini sangat fleksibel dipasang pada berbagai tingkat kemiringan atap spandek. Diproduksi dari baja lapis Zinium bersertifikasi SNI 4096:2007 yang tahan korosi puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-standar-segitiga.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-standart.webp',
    technicalBannerText:
      'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-standar.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Standart.glb',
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

