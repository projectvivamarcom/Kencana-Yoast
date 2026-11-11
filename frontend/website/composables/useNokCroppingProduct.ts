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

export const useNokCroppingProduct = () => {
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
    { label: isEn.value ? 'Profile Width' : 'Lebar Profil', value: '385 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '105 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '6 m, and custom available' : '6 m, dan bisa custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.35 mm' }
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
      badge: 'Precision Cropping Fit',
      title: isEn.value ? 'Precision Curved Profile' : 'Profil lekukan presisi',
      description: isEn.value
        ? 'Precisely engineered with cropping corrugations that follow the contours of roof sheets, seamlessly sealing gaps against storm winds and driving rain.'
        : 'Didesain presisi dengan lekukan cropping yang mengikuti kontur puncak lembaran atap, menutup sempurna ruang celah dari terpaan angin badai dan tempias air hujan deras.',
      image: '/assets/roofing-walling/aksesoris/nok-cropping-showcase-card1.webp',
      imageAlt: isEn.value ? 'Kencana Nok Cropping 3D Precision Profile' : 'Nok Cropping Kencana Profil Presisi 3D',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Heavy Duty Protection',
      title: isEn.value ? 'Rigid Edge Folding' : 'Lipatan tepi kokoh',
      description: isEn.value
        ? 'Manufactured from high-quality Zinium zinc-aluminium alloy steel resistant to extreme tropical weather, intense sunlight, and rainwater acidity.'
        : 'Terbuat dari material baja paduan seng-aluminium Zinium berkualitas tinggi yang tahan terhadap paparan cuaca tropis ekstrem, panas matahari, dan asam air hujan.',
      image: '/assets/roofing-walling/aksesoris/nok-cropping-showcase-card2.webp',
      imageAlt: isEn.value ? 'Ridge Peak Angle Detail of Kencana Nok Cropping' : 'Detail Sudut Puncak Nok Cropping Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Contour Interlock',
      title: isEn.value ? 'Contours Following Roof Waves' : 'Lekukan mengikuti gelombang atap',
      description: isEn.value
        ? 'Perfectly seals corrugation gaps of steel roofing sheets, keeping roofs free from wind-driven rain and water seepage.'
        : 'Menutup sempurna celah gelombang atap seng/baja ringan sehingga bebas dari tempias angin kencang dan rembesan air.',
      image: '/assets/roofing-walling/aksesoris/nok-cropping-showcase-card3.webp',
      imageAlt: isEn.value ? 'Cropping Contour Peak of Kencana Nok Cropping' : 'Lekukan Cropping Puncak Nok Cropping Kencana',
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
      name: isEn.value ? 'Standard Nok Cropping 6M' : 'Nok Cropping Standar 6M',
      code: 'NOK-CRP-385-6M',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: isEn.value
        ? '6-meter length — Standard size ideal for factories, warehouses, and wide-span industrial buildings.'
        : 'Panjang 6 meter — Ukuran standar ideal untuk pabrik, gudang, dan bangunan industri bentang luas.'
    },
    {
      name: isEn.value ? 'Nok Cropping Custom Length' : 'Nok Cropping Custom Length',
      code: 'NOK-CRP-385-CST',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: isEn.value
        ? 'Customized length to project requirements — Minimizes cut waste on shophouses, canopies, and residential projects.'
        : 'Panjang sesuai kebutuhan proyek — Meminimalkan sisa potongan pada bangunan ruko, kanopi, dan hunian.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Special Screws with Watertight EPDM Washers' : 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description: isEn.value
        ? 'Locking screws for ridges on roof corrugations with heat-resistant, anti-leak elastic EPDM rubber washers.'
        : 'Sekrup pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas dan anti bocor.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    },
    {
      name: isEn.value ? 'Kencana Edge Flashing' : 'Flashing Penutup Kencana',
      subtitle: isEn.value ? 'Corner & Side Wall Flashing Plate' : 'Plat Penutup Sudut & Dinding Samping',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Corner Seal',
      description: isEn.value
        ? 'Protective component for edges and wall transitions bordering the ends of cropping ridges.'
        : 'Komponen pelindung sisi pinggir dan perbatasan antara dinding dengan ujung nok cropping.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? 'Custom As Needed' : 'Custom Sesuai Kebutuhan' }
      ]
    },
    {
      name: isEn.value ? 'Kencana Ecospan Roof' : 'Atap Ecospan Kencana',
      subtitle: isEn.value ? 'Popular Industrial Corrugated Roof' : 'Atap Gelombang Industri Populer',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Matching Roof',
      description: isEn.value
        ? 'Symmetrical corrugated roof profile with 1000 mm width perfectly suited for pairing with Nok Cropping.'
        : 'Profil atap gelombang simetris lebar 1000 mm yang sangat cocok dipadukan dengan Nok Cropping.',
      specs: [
        { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '1000 mm' },
        { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '25 mm' }
      ]
    }
  ])

  // Step-by-step installation instructions
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure all roof sheets are installed neatly and level at the ridge line of the lightweight steel structure.',
    'Position Nok Cropping on the roof ridge with the wing contours nesting snugly over the corrugation peaks of the roof sheets.',
    'Provide a joint overlap distance of at least 200 mm between ridge caps to prevent wind-driven rain penetration.',
    'Fasten the ridge cap to the corrugation crests using SDS screws with EPDM rubber washers without overtightening.',
    'Apply sealing tape or silicone sealant at overlap junctions if needed for extra protection in high-wind regions.'
  ] : [
    'Pastikan seluruh lembaran atap terpasang rapi dan rata pada garis puncak bubungan rangka baja ringan.',
    'Posisikan Nok Cropping di atas puncak atap dengan lekukan sayap nok menutupi gelombang puncak lembaran atap secara presisi.',
    'Berikan jarak overlap sambungan antar-nok minimal 200 mm untuk mencegah penetrasi air hujan angin.',
    'Ikat nok pada puncak gelombang atap menggunakan baut SDS ber-ring karet EPDM tanpa mengencangkan berlebih agar karet tidak retak.',
    'Gunakan sealing tape atau silicone sealant pada titik pertemuan overlap bila diperlukan untuk perlindungan ekstra di area berangin kencang.'
  ])

  const productData = computed(() => ({
    title: 'Nok Cropping',
    category: 'Roofing & Walling',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Accessories' : 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-cropping.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: isEn.value
      ? 'Nok Cropping High-Precision Leak-Proof Ridge Cap with SNI Standards'
      : 'Nok Cropping Penutup Puncak Atap Presisi Anti Bocor Berstandar SNI',
    introDescription: isEn.value
      ? 'Designed with corrugations matching the roof profile to seal ridge gaps and prevent intrusion of driving rain, dust, and pests.'
      : 'Dirancang dengan lekukan yang sesuai profil atap bergelombang untuk menutup celah bubungan dan membantu mencegah masuknya tampias hujan, debu, serta hewan kecil.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-cropping.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-cropping.png',
    technicalBannerText: isEn.value
      ? 'Precisely seals roof ridge gaps, protecting buildings from dust, rainwater, and pests.'
      : 'Menutup celah di puncak atap secara presisi, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-cropping.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Cropping.glb',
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
