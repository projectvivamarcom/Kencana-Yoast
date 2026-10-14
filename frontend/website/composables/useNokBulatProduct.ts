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

export const useNokBulatProduct = () => {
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
    { label: 'Lebar Profil', value: '210 mm' },
    { label: 'Tinggi Profil', value: '90 mm' },
    { label: 'Panjang', value: '0,90 m' },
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
      badge: 'Aerodynamic Half Round',
      title: 'Desain Melengkung Aerodinamis Memecah Angin Kencang',
      description:
        'Bentuk setengah lingkaran yang halus tidak hanya menambah keindahan atap tetapi juga meminimalkan hambatan angin badai, menjadikannya pilihan sangat aman bagi wilayah pesisir dan dataran tinggi.',
      image: '/assets/roofing-walling/aksesoris/nok-bulat-showcase-card1.webp',
      imageAlt: 'Nok Bulat Kencana Tampak Lengkung Busur'
    },
    {
      id: 'showcase-2',
      badge: 'Leakproof Protection',
      title: 'Sambungan Overlap Rapat Anti Bocor & Anti Tempias',
      description:
        'Sistem tumpangan presisi antar-lembaran nok bulat memastikan tidak ada celah air merembes masuk ke bagian loteng atau plafon bangunan.',
      image: '/assets/roofing-walling/aksesoris/nok-bulat-showcase-card2.webp',
      imageAlt: 'Profil Memanjang Bertingkat Nok Bulat Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Aerodynamic Finish',
      title: 'Estetika Lengkung Modern & Bebas Karat',
      description:
        'Memberikan sentuhan arsitektur mewah pada puncak atap dengan ketahanan anti korosi unggul dari baja Zinium.',
      image: '/assets/roofing-walling/aksesoris/nok-bulat-showcase-card3.webp',
      imageAlt: 'Nok Bulat Kencana Sudut Perspektif 3D'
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
      name: 'Nok Bulat Color Coated (0.90M)',
      code: 'NOK-BLT-CLR-90',
      lebarEfektif: '210 mm',
      tinggiGelombang: '90 mm',
      aplikasi: 'Panjang 0.90 Meter — Finishing cat mengkilap pilihan warna Zinium untuk atap modern dan hunian asri.'
    },
    {
      name: 'Nok Bulat Berpasir / Rocky (0.90M)',
      code: 'NOK-BLT-RCK-90',
      lebarEfektif: '210 mm',
      tinggiGelombang: '90 mm',
      aplikasi: 'Panjang 0.90 Meter — Finishing taburan pasir batu alam alami, serasi untuk atap Genteng Rocky dan peredam bising.'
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
        'Genteng metal klasik yang sangat serasi dipadukan dengan Nok Bulat melengkung.',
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
        'Genteng metal berpasir alami yang cocok menggunakan Nok Bulat varian Rocky.',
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
        'Baut pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan pertemuan puncak bidang atap atau genteng metal terpasang lurus dan rapat.',
    'Posisikan Nok Bulat tepat di garis puncak dengan lengkungan berada simetris di tengah pertemuan atap.',
    'Berikan jarak overlap sambungan antar-nok minimal 100 mm searah dengan arah mata angin dominan.',
    'Pasang sekrup SDS Kencana ber-ring EPDM pada kedua sisi sayap nok secara teratur dan tidak terlalu kencang.',
    'Periksa kembali seluruh garis nok untuk memastikan kerapian visual dan sambungan yang kedap air.'
  ]

  const productData = {
    title: 'Nok Bulat',
    category: 'Roofing & Walling',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-bulat.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: 'Nok Bulat Bubungan Puncak Setengah Lingkaran Aerodinamis & Elegan',
    introDescription:
      'Nok Bulat KENCANA adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap dan jurai luar bangunan. Menghadirkan profil lengkung setengah lingkaran yang elegan dan aerodinamis, nok ini memecah terpaan angin badai serta melindungi bangunan dari debu, air hujan, dan hewan kecil. Diproduksi dari baja lapis Zinium bersertifikasi SNI 4096:2007 yang tahan karat puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-bulat.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-bulat.webp',
    technicalBannerText:
      'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-bulat.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Bulat.glb',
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

