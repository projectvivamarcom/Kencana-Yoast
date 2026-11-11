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

export const useNokSpcProduct = () => {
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
    { label: isEn.value ? 'Length' : 'Panjang', value: '3 m' },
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
      badge: 'Special Cap Geometry',
      title: isEn.value ? 'Sturdier Trapezoidal Profile' : 'Profil trapesium lebih kokoh',
      description: isEn.value
        ? 'The SPC (Special Profile Cap) geometry provides a high moment of inertia so ridge sheets resist bending or fluttering during strong storm winds.'
        : 'Profil tekukan SPC (Special Profile Cap) memberikan momen inersia yang tinggi sehingga lembaran nok tidak mudah melengkung atau bergetar saat diterpa angin kencang.',
      image: '/assets/roofing-walling/aksesoris/nok-spc-showcase-card1.webp',
      imageAlt: isEn.value ? 'Kencana Nok SPC 3D Trapezoidal Profile' : 'Nok SPC Kencana Profil Trapesium 3D',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Total Weather Barrier',
      title: isEn.value ? 'Protection Against Wind-Driven Rain' : 'Perlindungan dari tampias hujan',
      description: isEn.value
        ? 'Tightly and securely seals apex gaps, keeping under-roof areas dry, clean, and leak-free.'
        : 'Menutup celah di puncak atap secara rapat dan kuat, menjaga area bawah atap tetap kering, bersih, dan bebas bocor.',
      image: '/assets/roofing-walling/aksesoris/nok-spc-showcase-card2.webp',
      imageAlt: isEn.value ? 'Apex Closure Perspective of Kencana Nok SPC' : 'Perspektif Penutup Puncak Nok SPC Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'High Rigidity Cap',
      title: isEn.value ? 'More Stable Ridge Structure' : 'Struktur nok lebih stabil',
      description: isEn.value
        ? 'Special SPC bending profile increases resistance against impact and wind vibrations without corrosion risks.'
        : 'Profil tekukan khusus SPC meningkatkan daya tahan terhadap benturan dan getaran angin tanpa risiko berkarat.',
      image: '/assets/roofing-walling/aksesoris/nok-spc-showcase-card3.webp',
      imageAlt: isEn.value ? 'Front Ridge Apex View of Kencana Nok SPC' : 'Tampak Muka Bubungan Nok SPC Kencana',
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
      name: isEn.value ? 'Standard Nok SPC 3M (0.25 – 0.35 mm)' : 'Nok SPC 3M Standar (0.25 – 0.35 mm)',
      code: 'NOK-SPC-385-LGT',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: isEn.value
        ? '3-meter length — Ideal for commercial canopies, shophouses, and multi-story structures.'
        : 'Panjang 3 Meter — Ideal untuk kanopi komersial, ruko, dan bangunan bertingkat.'
    },
    {
      name: isEn.value ? 'Heavy Duty Nok SPC 3M (0.40 – 0.50 mm)' : 'Nok SPC 3M Heavy Duty (0.40 – 0.50 mm)',
      code: 'NOK-SPC-385-HVY',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: isEn.value
        ? '3-meter length — Industrial grade thickness for manufacturing plants, logistics warehouses, and aircraft hangars.'
        : 'Panjang 3 Meter — Ketebalan industri untuk pabrik manufaktur, gudang logistik, dan hanggar.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Kencana Ecospan Roof' : 'Atap Ecospan Kencana',
      subtitle: isEn.value ? 'Popular Industrial Corrugated Roof' : 'Atap Gelombang Industri Populer',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Industrial Match',
      description: isEn.value
        ? '1000 mm symmetrical corrugated roof perfectly paired with Nok SPC.'
        : 'Atap gelombang simetris 1000 mm yang sangat cocok menggunakan Nok SPC.',
      specs: [
        { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '1000 mm' },
        { label: 'Material', value: 'Zinium AZ100' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Special Screws with Watertight EPDM Washers' : 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description: isEn.value
        ? 'Fasteners for ridge caps on roof waves with heat-resistant elastic EPDM rubber washers.'
        : 'Baut pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ])

  // Step-by-step installation instructions
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure both roof slopes are installed straight and rigid on the roof truss structure.',
    'Position Nok SPC directly over the apex line with the 385 mm wings covering both slopes proportionally.',
    'Provide an overlap distance between ridge caps of at least 150 mm.',
    'Fasten the ridge cap to the battens/purlins using SDS screws with EPDM washers into the base grooves of the ridge profile.',
    'Ensure all ridge sheets are securely fastened, aligned, and sealed watertight.'
  ] : [
    'Pastikan bidang atap pada kedua lereng sudah terpasang lurus dan kaku pada rangka atap.',
    'Posisikan Nok SPC tepat di atas garis puncak dengan sayap 385 mm menutupi kedua lereng secara proporsional.',
    'Berikan jarak overlap sambungan antar-nok minimal 150 mm.',
    'Ikat nok ke rangka reng / gording menggunakan sekrup SDS ber-ring EPDM pada lekukan dasar profil nok.',
    'Pastikan seluruh deretan nok terpasang kencang, rapi, dan segel washer menempel kedap air.'
  ])

  const productData = computed(() => ({
    title: 'Nok SPC',
    category: isEn.value ? 'Roof Structural' : 'Struktural Atap',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Accessories' : 'Aksesoris',
    subCategoryUrl: '/produk-struktural-atap',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-spc.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: isEn.value
      ? 'Nok SPC (Special Profile Cap) Defined & Ultra-Strong Roof Apex Closure'
      : 'Nok SPC (Special Profile Cap) Penutup Puncak Atap Tegas & Ekstra Kuat',
    introDescription: isEn.value
      ? 'Engineered with a distinctive trapezoidal fold profile to seal roof ridge gaps, protecting buildings from dust, rain seepage, and pests while presenting a modern, sturdy roofline.'
      : 'Dirancang dengan profil tekukan trapesium khusus untuk menutup celah bubungan atap, membantu melindungi bangunan dari debu, tampias hujan, dan hewan kecil, sekaligus menghadirkan tampilan atap modern dan kokoh.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-spc.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-spc.webp',
    technicalBannerText: isEn.value
      ? 'Seals gaps at the roof ridge, protecting the building from dust, rainwater, and pests.'
      : 'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-spc.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-SPC.glb',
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
