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

export const useNokAtapLengkungProduct = () => {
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
    { label: 'Lebar Profil', value: '520 mm' },
    { label: 'Tinggi Profil', value: '- mm' },
    { label: 'Panjang', value: '0,55 m' },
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
      badge: 'Precision Curved Fit',
      title: 'Solusi Penutup Puncak Sempurna untuk Atap Melengkung',
      description:
        'Dibuat dengan teknologi crimping presisi tinggi, Nok Atap Lengkung dirancang khusus untuk mengikuti lekukan bidang atap busur tanpa perlu dipaksa atau ditekuk manual di lapangan, menjamin hasil rapi dan kedap air.',
      image: '/assets/roofing-walling/aksesoris/atap-lengkung-showcase-card1.webp',
      imageAlt: 'Nok Atap Lengkung Kencana Profil Busur Lengkung',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Weather & Dust Seal',
      title: 'Melindungi Celah Kubah dari Air Hujan & Debu Ekstrem',
      description:
        'Memberikan perlindungan optimal pada puncak kubah dan kanopi lengkung dari terpaan angin badai dan tempias air hujan deras.',
      image: '/assets/roofing-walling/aksesoris/atap-lengkung-showcase-card2.webp',
      imageAlt: 'Perspektif 3D Lembaran Lengkung Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Precision Curved Fit',
      title: 'Aplikasi Puncak Kubah Rapi & Bebas Karat',
      description:
        'Terpasang sempurna mengikuti lengkungan atap kanopi dan gedung tanpa celah, memberikan perlindungan cuaca maksimal serta estetika modern.',
      image: '/assets/roofing-walling/aksesoris/atap-lengkung-showcase-card3.webp',
      imageAlt: 'Detail Gelombang Crimping Nok Atap Lengkung Kencana',
      fit: 'cover'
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
      name: 'Nok Lengkung Standar (0.55M)',
      code: 'NOK-LKG-520-55',
      lebarEfektif: '520 mm',
      tinggiGelombang: 'Crimped',
      aplikasi: 'Panjang 0.55 Meter — Digunakan untuk atap lengkung kanopi perumahan, carport, dan walkway.'
    },
    {
      name: 'Nok Lengkung Custom Radius',
      code: 'NOK-LKG-520-CST',
      lebarEfektif: '520 mm',
      tinggiGelombang: 'Crimped',
      aplikasi: 'Radius kelengkungan custom — Untuk gelanggang olahraga, kubah industri, dan hanggar.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Atap Lengkung Kencana',
      subtitle: 'Model Atap Busur Tanpa Sambungan',
      image: '/assets/roofing-walling/atap/atap-lengkung.png',
      badge: 'Perfect Match',
      description:
        'Lembaran atap gelombang yang diproses lengkung presisi pabrik.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tebal', value: '0.25 - 0.50 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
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
    'Pastikan konstruksi atap lengkung sudah terpasang stabil dan garis pertemuan puncak busur berada pada posisi yang rata.',
    'Posisikan Nok Atap Lengkung di atas titik puncak dengan bagian melengkung 200 mm berada di tengah.',
    'Berikan overlap tumpangan antar-nok minimal 100 mm searah arah angin.',
    'Kencangkan nok menggunakan sekrup SDS ber-ring karet EPDM pada kedua sisi sayap horizontal 175 mm.',
    'Periksa kelurusan dan kerapatan seluruh deretan nok agar bebas dari celah kebocoran air hujan.'
  ]

  const productData = {
    title: 'Nok Atap Lengkung',
    category: 'Roofing & Walling',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-atap-lengkung.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: 'Nok Atap Lengkung Penutup Puncak Kubah & Kanopi Melengkung Presisi',
    introDescription:
      'Nok Atap Lengkung KENCANA adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap melengkung. Diproduksi dengan mesin crimping berteknologi tinggi, nok ini dirancang khusus untuk mengikuti profil busur atap atau kanopi lengkung, melindungi bangunan dari debu, tempias air hujan, dan hewan kecil. Terbuat dari baja lapis Zinium bersertifikasi SNI 4096:2007 yang tahan korosi puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-lengkung.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-atap-lengkung.webp',
    technicalBannerText:
      'Menutup celah di puncak atap melengkung, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-atap-lengkung.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Atap-Lengkung.glb',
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

