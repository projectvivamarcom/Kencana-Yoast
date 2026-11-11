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

export const useKr3Product = () => {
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
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '760 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '30 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.30 - 0.50 mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' }
  ])

  // Parameter specifications (pure HTML table)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550',
      sublabel: isEn.value ? 'Minimum yield strength 5,500 kg/cm² (G550)' : 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: isEn.value ? 'Material SNI' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Minimum – 60° Maximum' : '5° Maksimal 60°'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan pelindung',
      value: isEn.value ? 'Zinc – Aluminium (Zinium)' : 'Zinc – Aluminium'
    }
  ])

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Efficient Roof Drainage Area' : 'Tampungan area atap efisien',
      image: '/assets/roofing-walling/atap/kr3-showcase-card1-tampungan.webp',
      imageAlt: isEn.value ? 'KR3 760 Roofing Kencana' : 'Atap KR3 760 Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Watertight Leak-Proof Seam' : 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/kr3-showcase-card2-sambungan.webp',
      imageAlt: isEn.value ? 'KR3 760 Overlap System Kencana' : 'Sistem Overlap KR3 760 Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Optimal Flow Rate' : 'Daya alir optimal',
      image: '/assets/roofing-walling/atap/kr3-showcase-card3-dayaalir.webp',
      imageAlt: isEn.value ? 'KR3 760 Structural Rigidity Kencana' : 'Kekakuan Struktur KR3 760 Kencana',
      fit: 'cover'
    }
  ])

  // Features matching live website graphic (Group-48096691-1-scaled.png)
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Ideal for Wide Spans' : 'Sesuai untuk bentangan lebar',
      description: isEn.value
        ? 'Suitable for wide-span buildings and low-pitch roofs (small pitch angles)'
        : 'Sesuai untuk bangunan dengan bentangan lebar dan landai (sudut kecil)',
      icon: '/assets/img/icon/warehouse 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Interlocking Overlap System' : 'Sistem tumpangan',
      description: isEn.value
        ? 'Overlapping system that nests tightly with closed angles'
        : 'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      icon: '/assets/img/icon/Union-1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Concealed Fastening' : 'Pengikat tersembunyi',
      description: isEn.value
        ? 'Concealed fastening beneath the profile with secure clamping system'
        : 'Sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan',
      icon: '/assets/img/icon/no-vision 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Fast Installation' : 'Pemasangan Cepat',
      description: isEn.value
        ? 'Fast installation with neat and aligned finished results'
        : 'Pemasangan cepat dengan hasil akhir rapi dan sejajar',
      icon: '/assets/img/icon/setting 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Leak Resistant' : 'Tahan bocor',
      description: isEn.value
        ? 'Provides superior resistance against water leakage'
        : 'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'High Wind Load Resistance' : 'Menahan beban angin yang cukup kuat',
      description: isEn.value
        ? 'Robustly engineered to withstand severe wind forces and suction loads'
        : 'Dirancang kokoh menahan terpaan dan beban angin yang cukup kuat',
      icon: '/assets/img/icon/wind-shield 1.png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Manufactured with high-grade premium materials'
        : 'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'Roll On Site (ROS) Facility' : 'Fasilitas Roll On Site (ROS)',
      description: isEn.value
        ? 'Lengths over 14 meters can use ROS directly on site'
        : '> 14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'KR3 760',
      code: 'KR-3-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '30 mm (Deep Rib)',
      aplikasi: isEn.value
        ? 'Wide-span industrial buildings, logistics warehouses, high rainfall factories, and low-slope commercial canopies.'
        : 'Bangunan industri bentang lebar, gudang logistik, pabrik dengan debit curah hujan tinggi, dan kanopi komersial sudut landai.'
    }
  ])

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Fastener Screw with EPDM Washer Ring' : 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description: isEn.value
        ? 'Sharp-threaded SDS screw with EPDM washer for secure fastening to purlins without seepage.'
        : 'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording rangka atap tanpa rembesan.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    },
    {
      name: isEn.value ? 'Thermal & Acoustic Shield Insulation' : 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description: isEn.value
        ? 'Double-sided aluminium bubble foil insulation to maintain comfortable warehouse temperatures and dampen rain sound.'
        : 'Peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu gudang/pabrik serta meredam suara hujan.',
      specs: [
        { label: isEn.value ? 'Type' : 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: isEn.value ? 'Efficiency' : 'Efisiensi', value: isEn.value ? 'Reduces Temp up to 8°C' : 'Meredam Suhu s/d 8°C' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure purlin spacing is accurately calculated according to BMT thickness and KR-3 roof span.',
    'Install the first sheet perpendicular to the gutter line and drive SDS screws through the wave rib crests.',
    'Check the capillary groove at the overlap seam to ensure it does not pinch or twist when screws are driven.',
    'Install stitch screws between purlin spans to ensure the lap joint locks tight.'
  ] : [
    'Pastikan jarak gording diperhitungkan secara akurat sesuai ketebalan BMT dan bentang bidang atap KR-3.',
    'Pasang lembaran pertama tegak lurus dengan garis tirisan dan kunci baut SDS pada puncak rusuk gelombang.',
    'Cek alur kapiler sambungan overlap agar tidak terjepit atau melintir saat sekrup dikencangkan.',
    'Pasang sekrup jahit di antara bentang gording untuk memastikan sambungan tumpangan terkunci rapat.'
  ])

  const productData = computed(() => ({
    title: 'KR3 760',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-kr3.webp',
    introBadge: 'KENCANA Deep Rib Series',
    introHeading: isEn.value
      ? '30 mm Wave Height with High Water Discharge Capacity & Center Stiffening Rib'
      : 'Tinggi Gelombang 30 mm dengan Kapasitas Debit Air Sangat Besar & Rusuk Penguat Tengah',
    introDescription: isEn.value
      ? 'Engineered with a three-rib profile and rust-resistant coating, with an interlocking overlap system to help reduce the risk of leakage across diverse roofing needs.'
      : 'Dirancang dengan profil tiga gelombang dan lapisan tahan karat, serta sistem overlapping untuk membantu mengurangi risiko kebocoran pada berbagai kebutuhan atap.',
    sideImage: '/assets/roofing-walling/atap/kr3.png',
    technicalBannerBg: '/assets/roofing-walling/atap/kr3-760-banner.webp',
    technicalBannerText: isEn.value
      ? 'Center line profile design adds roof rigidity while facilitating smoother discharge of heavy tropical rain.'
      : 'Desain profil garis di bagian tengah menambah kekuatan atap sekaligus membantu mengalirkan air hujan deras dengan lebih lancar.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-KR3-760.png',
    model3dUrl: '/assets/roofing-walling/atap/KR3.glb',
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
