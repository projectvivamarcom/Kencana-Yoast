import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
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
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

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

  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Profile Width' : 'Lebar Profil', value: '230 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '30 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '3 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.40 mm' }
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550',
      entries: [
        { value: 'Zinium® G550', sublabel: isEn.value ? 'Minimum yield strength 5500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm2' },
        { value: 'Zinium® G300', sublabel: isEn.value ? 'for colored ridge products' : 'untuk produk Nok berwarna' }
      ]
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Coating Protection' : 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ])

  // Showcase Cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: 'Genteng Metal Match',
      title: isEn.value ? 'Profile Following Roof Shape' : 'Profil mengikuti bentuk atap',
      description: isEn.value
        ? 'Accurately tailored ridge angle and flange profile matching the slope of metal tile roofs, providing flawless tightness at ridge junctions and outer hips.'
        : 'Bentuk sudut dan sayap nok yang disesuaikan secara akurat dengan kemiringan atap genteng metal, memberikan kerapatan sempurna pada pertemuan puncak serta jurai luar bangunan hunian.',
      image: '/assets/roofing-walling/aksesoris/nok-genteng-showcase-card1.webp',
      imageAlt: isEn.value ? 'Kencana Nok Genteng Longitudinal 3D Profile' : 'Nok Genteng Kencana Profil Memanjang 3D',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Weatherproof Shield',
      title: isEn.value ? 'Protection Against Wind-Driven Rain' : 'Perlindungan dari tampias hujan',
      description: isEn.value
        ? 'Prevents driving rainwater from penetrating underneath the roof truss while enhancing architectural aesthetic roofline definition.'
        : 'Mencegah air hujan angin menerobos ke bagian bawah rangka atap sekaligus mempercantik garis estetika arsitektur mahkota atap bangunan Anda.',
      image: '/assets/roofing-walling/aksesoris/nok-genteng-showcase-card2.webp',
      imageAlt: isEn.value ? 'Peak Elevation of Kencana Nok Genteng' : 'Elevasi Puncak Nok Genteng Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Metal Tile Fit',
      title: isEn.value ? 'High-Precision Profile Angle' : 'Sudut profil presisi',
      description: isEn.value
        ? 'Blends seamlessly with metal roof curves to create a sturdy, elegant, and leak-proof roof crown lasting the lifetime of the building.'
        : 'Menyatu rapi dengan garis lekuk genteng metal menghadirkan mahkota atap hunian yang kokoh, elegan, dan tahan bocor seumur bangunan.',
      image: '/assets/roofing-walling/aksesoris/nok-genteng-showcase-card3.webp',
      imageAlt: isEn.value ? 'Flange Curve Detail of Kencana Nok Genteng' : 'Detail Flange Lekukan Nok Genteng Kencana',
      fit: 'cover'
    }
  ])

  // Features list
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'High-Quality Material' : 'Material berkualitas tinggi',
      description: isEn.value
        ? 'Made from Bj. LAS G550 high-tensile steel with minimum tensile strength of 550 MPa, providing extra resistance against loads and impacts.'
        : 'Terbuat dari baja ringan Bj. LAS G550 dengan kekuatan tarik minimal 550 MPa, memberikan daya tahan ekstra terhadap beban dan benturan.',
      iconName: 'coil (1) 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Lightweight & Easy to Install' : 'Ringan & Mudah Dipasang',
      description: isEn.value
        ? 'Lightweight profile facilitates quick installation while minimizing load on the roof truss structure.'
        : 'Bobot yang ringan memudahkan pemasangan serta mengurangi beban pada struktur rangka atap.',
      iconName: 'fabric 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Precision & Clean Finish' : 'Presisi & Hasil Rapi',
      description: isEn.value
        ? 'Manufactured with modern technology for precise, neat results.'
        : 'Diproduksi dengan teknologi modern untuk hasil yang presisi, rapi',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Extreme Weather Resistance' : 'Tahan Cuaca Ekstrem',
      description: isEn.value
        ? 'Engineered to withstand scorching heat, torrential rain, and high humidity without degrading.'
        : 'Dirancang untuk menghadapi panas terik, hujan deras, dan kelembapan tinggi tanpa mengurangi kualitas dan daya tahannya.',
      iconName: 'weather-warning 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Aesthetic Appearance' : 'Tampilan Estetik',
      description: isEn.value
        ? 'Adds an elegant touch to your building roofline.'
        : 'Menambah kesan elegan pada atap rumah Anda',
      iconName: 'star 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Rust Resistant' : 'Tahan karat',
      description: isEn.value
        ? 'Protected by an aluminium-zinc coating that guards against corrosion.'
        : 'Dilengkapi dengan pelapis aluminium seng yang melindungi dari korosi.',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Plain / Color Coated Ridge Cap (3M)' : 'Nok Genteng Polos / Color Coated (3M)',
      code: 'NOK-GTG-CLR-3M',
      lebarEfektif: '230 mm',
      tinggiGelombang: '30 mm',
      aplikasi: isEn.value
        ? '3-meter length — Ideal for Classic metal tiles with a sleek glossy color finish.'
        : 'Panjang 3 Meter — Cocok untuk genteng metal tipe Klasik dan finishing warna halus mengkilap.'
    },
    {
      name: isEn.value ? 'Stone Granule / Rocky Ridge Cap (3M)' : 'Nok Genteng Berpasir / Rocky (3M)',
      code: 'NOK-GTG-RCK-3M',
      lebarEfektif: '230 mm',
      tinggiGelombang: '30 mm',
      aplikasi: isEn.value
        ? '3-meter length — Finished with natural stone granules, perfectly matching Rocky and Granule Cakra tiles.'
        : 'Panjang 3 Meter — Dilengkapi taburan pasir batu alam alami, serasi untuk Genteng Rocky dan Cakra Berpasir.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Kencana Classic Metal Tile' : 'Genteng Klasik Kencana',
      subtitle: isEn.value ? 'Lightweight Metal Tile (1/10 Weight of Concrete)' : 'Genteng Metal Ringan 1/10 Genteng Beton',
      image: '/assets/roofing-walling/genteng/genteng-klasik.png',
      badge: 'Classic Match',
      description: isEn.value
        ? 'Traditional metal tile with graceful wave profiles and ultra-lightweight structural load.'
        : 'Genteng metal tradisional dengan profil gelombang anggun dan bobot ekstra ringan.',
      specs: [
        { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '800 mm' },
        { label: 'Material', value: 'Zinium AZ100' }
      ]
    },
    {
      name: isEn.value ? 'Kencana Rocky Metal Tile' : 'Genteng Rocky Kencana',
      subtitle: isEn.value ? 'Natural Stone Granule Coated Metal Tile' : 'Genteng Metal Taburan Pasir Batu Alam',
      image: '/assets/roofing-walling/genteng/genteng-rocky.png',
      badge: 'Rocky Match',
      description: isEn.value
        ? 'Natural stone granule coated metal tile providing rain noise dampening and solar heat insulation.'
        : 'Genteng metal berpasir alami peredam bising hujan lebat dan penahan panas surya.',
      specs: [
        { label: 'Finishing', value: isEn.value ? 'Natural Stone Granules' : 'Taburan Pasir Alami' },
        { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '800 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Special Screws with Watertight EPDM Washers' : 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description: isEn.value
        ? 'Fasteners for ridge caps on lightweight steel battens with leak-proof elastic EPDM rubber ring washers.'
        : 'Baut pengikat nok pada reng baja ringan dengan ring washer karet EPDM elastis anti bocor.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ])

  // Step-by-step installation instructions
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure the metal tile roof surface is installed neatly and level along the peak ridge line and external hips.',
    'Position Nok Genteng over the roof apex with flanges covering both sides of tiles symmetrically.',
    'Provide an overlap joint distance between ridge caps of at least 150 mm.',
    'Fasten the ridge cap to the lightweight steel battens using SDS screws with EPDM washers evenly on both flanges.',
    'Double check all ridge joints to ensure snug, robust, and neat alignment along the ridge crest.'
  ] : [
    'Pastikan bidang atap genteng metal sudah terpasang rapi dan rata pada garis bubungan puncak serta jurai luar.',
    'Posisikan Nok Genteng di atas puncak pertemuan genteng dengan sayap menutupi kedua sisi genteng secara simetris.',
    'Berikan overlapping sambungan antar-nok minimal 150 mm.',
    'Ikat nok ke rangka reng baja ringan menggunakan baut SDS ber-ring EPDM pada kedua sisi sayap secara teratur.',
    'Periksa kembali seluruh sambungan nok agar rapat, kokoh, dan rapi sepanjang garis puncak bubungan.'
  ])

  const productData = computed(() => ({
    title: 'Nok Genteng',
    category: 'Roofing & Walling',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Accessories' : 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-genteng.jpg',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: isEn.value
      ? 'Nok Genteng Metal Ridge Cap, Neat, High-Precision & Watertight'
      : 'Nok Genteng Metal Penutup Puncak Bubungan Rapi, Presisi & Kedap Air',
    introDescription: isEn.value
      ? 'Engineered to follow the contours of KENCANA metal tile roofs to seal gaps on ridges and external hips, preventing intrusion of driving rain, dust, and pests.'
      : 'Dirancang mengikuti bentuk atap genteng metal KENCANA untuk menutup celah pada bubungan dan jurai luar, membantu mencegah masuknya tampias hujan, debu, dan hewan kecil.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-genteng.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-genteng.webp',
    technicalBannerText: isEn.value
      ? 'Seals gaps at the roof ridge, protecting the building from dust, rainwater, and pests.'
      : 'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-genteng.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Genteng.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  }))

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
