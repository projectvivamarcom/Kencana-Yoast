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

export const useKr10Product = () => {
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
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '20 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' }
  ])

  // Parameter specifications (clean typography matching standard roofing products)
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
      title: isEn.value ? 'Wider Roof Drainage Area' : 'Tampungan area atap lebih luas',
      image: '/assets/roofing-walling/atap/kr10-showcase-card1.webp',
      imageAlt: isEn.value ? 'KR10 760 10-Rib Roof Kencana' : 'Atap 10 Gelombang KR10 760 Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Watertight Leak-Proof Seam' : 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/kr10-showcase-card2.webp',
      imageAlt: isEn.value ? 'KR10 760 Overlapping Seam Kencana' : 'Sambungan Overlapping KR10 760 Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Optimal Flow Rate' : 'Daya alir optimal',
      image: '/assets/roofing-walling/atap/kr10-showcase-card3.webp',
      imageAlt: isEn.value ? 'KR10 760 Wall & Roof Application Kencana' : 'Aplikasi Dinding & Atap KR10 760 Kencana',
      fit: 'cover'
    }
  ])

  // Features converted into pure HTML cards with Lucide icons
  // Features matching live site (Group-48096688-1-scaled.png)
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
      title: isEn.value ? 'Leak Resistant' : 'Tahan bocor',
      description: isEn.value
        ? 'Provides superior resistance against water leakage'
        : 'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Manufactured with high-grade premium materials'
        : 'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Custom Dimensions on Demand' : 'Ukuran sesuai permintaan',
      description: isEn.value
        ? 'Spacing and cut length tailored to order'
        : 'Jarak dan panjang sesuai pesanan',
      icon: '/assets/img/icon/width 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Roll On Site (ROS) Facility' : 'Fasilitas Roll On Site (ROS)',
      description: isEn.value
        ? 'Lengths over 14 meters can use ROS directly on site'
        : '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Greater Water Discharge Capacity' : 'Daya tampung air lebih besar',
      description: isEn.value
        ? 'More optimal rainwater runoff drainage flow'
        : 'Aliran pembuangan limpasan air hujan lebih optimal',
      icon: '/assets/img/icon/rain (3) 1.png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'KR10 760',
      code: 'KR-10-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '20 mm',
      aplikasi: isEn.value
        ? 'Wide-span industrial buildings, commercial warehouses, manufacturing plants, shophouses, and low-slope residences.'
        : 'Bangunan industri bentangan lebar, gudang komersial, pabrik manufaktur, ruko, dan perumahan sudut landai.'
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
        ? 'Sharp-threaded SDS screw with EPDM washer for secure fastening to purlins without damaging the sheets.'
        : 'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording tanpa merusak lembaran.',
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
        ? 'Double-sided aluminium bubble foil insulation to maintain indoor room comfort and dampen rain sound.'
        : 'Peredam panas bubble foil aluminium double side untuk menjaga kenyamanan suhu ruangan serta meredam suara hujan.',
      specs: [
        { label: isEn.value ? 'Type' : 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: isEn.value ? 'Efficiency' : 'Efisiensi', value: isEn.value ? 'Reduces Temp up to 8°C' : 'Meredam Suhu s/d 8°C' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Begin installation from the lower corner of the roof plane along the slope towards the ridge crest.',
    'Fasten side overlap joints with SDS screws at every purlin batten support.',
    'Ensure the overlap safety capillary grooves nest snugly without twisting.',
    'Use stitch screws between purlin spans to ensure the lap joint locks securely.'
  ] : [
    'Mulai pemasangan dari sudut bawah bidang atap searah kemiringan menuju bubungan puncak.',
    'Kunci sambungan overlap samping dengan sekrup SDS setiap tumpuan gording reng.',
    'Pastikan alur pengaman sambungan overlap saling menangkup rapat tanpa terpuntir.',
    'Gunakan baut jahit di antara jarak gording untuk memastikan sambungan terkunci sempurna.'
  ])

  const productData = computed(() => ({
    title: 'KR10 760',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-kr10.png',
    introBadge: 'KENCANA Multi-Rib Series',
    introHeading: isEn.value
      ? 'Symmetrical 10-Rib Roof Solution for Wide-Span Buildings & Low-Slope Pitches'
      : 'Solusi Atap 10 Gelombang Simetris untuk Bangunan Bentangan Lebar & Sudut Landai',
    introDescription: isEn.value
      ? 'Featuring a ten-rib profile, rust-resistant coating, and an interlocking overlap system to help reduce the risk of leakage, ideal for wide-span buildings with relatively low-slope pitches.'
      : 'Menghadirkan profil sepuluh gelombang dengan lapisan tahan karat dan sistem overlapping untuk membantu mengurangi risiko kebocoran, ideal untuk bangunan berbentang lebar dengan atap relatif landai.',
    sideImage: '/assets/roofing-walling/atap/kr10.png',
    technicalBannerBg: '/assets/roofing-walling/atap/kr10-760-banner.webp',
    technicalBannerText: isEn.value
      ? 'The 10-rib roof is engineered for wide-span buildings with low slopes, equipped with safety capillary grooves to help reduce the risk of leakage.'
      : 'Atap 10 gelombang dirancang untuk bangunan dengan bentang lebar dan kemiringan landai, serta dilengkapi alur pengaman yang membantu mengurangi risiko kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-KR10-760.png',
    model3dUrl: '/assets/roofing-walling/atap/KR10.glb',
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
