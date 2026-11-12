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

export const useGelombangBulatProduct = () => {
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
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '800 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '18 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.25 - 0.35) mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' }
  ])

  // Parameter specifications (pure HTML table)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550'
    },
    {
      label: isEn.value ? 'Material SNI' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Minimum – 60° Maximum' : 'Minimal 5° Maksimal 60°'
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
      title: isEn.value ? 'Efficient Roof Drainage Area' : 'Tampungan Area Atap Efisien',
      image: '/assets/roofing-walling/atap/gelombang-bulat-showcase-card1.webp',
      imageAlt: isEn.value ? 'Sinusoidal Corrugated Roofing Kencana' : 'Atap Gelombang Bulat Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'More Stable & Stiff Corrugated Profile' : 'Profil gelombang lebih stabil dan kokoh',
      image: '/assets/roofing-walling/atap/gelombang-bulat-showcase-card2.webp',
      imageAlt: isEn.value ? 'Corrugated Overlap System Kencana' : 'Sistem Tumpangan Gelombang Bulat Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Optimal Flow Rate' : 'Daya Alir Optimal',
      image: '/assets/roofing-walling/atap/gelombang-bulat-showcase-card3.webp',
      imageAlt: isEn.value ? 'Rainwater Drainage Gelombang Bulat Kencana' : 'Pembuangan Air Gelombang Bulat Kencana',
      fit: 'cover'
    }
  ])

  // Features matching live site (Group-48096719-scaled.png)
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Corrugated Wave Design' : 'Desain atap gelombang',
      description: isEn.value
        ? 'Features an elegant sinusoidal curve design that provides a classic, smooth profile'
        : 'Memiliki design gelombang yang elegan dan terkesan halus',
      icon: '/assets/img/icon/water-waves 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Interlocking Overlap System' : 'Sistem tumpangan',
      description: isEn.value
        ? 'Overlapping system that nests tightly with closed angles to prevent leaks'
        : 'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      icon: '/assets/img/icon/Union-1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Easy Installation' : 'Pemasangan mudah',
      description: isEn.value
        ? 'Fast, easy, and labor-efficient installation process'
        : 'Pemasangan cepat, mudah dan efisien',
      icon: '/assets/img/icon/setting 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Rust Resistant' : 'Tahan karat',
      description: isEn.value
        ? 'Manufactured with high-quality Zinium steel that resists rust and corrosion'
        : 'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'High Wind Load Resistance' : 'Menahan beban angin yang cukup kuat',
      description: isEn.value
        ? 'Tested and proven safe against severe storm suction loads and extreme weather.'
        : 'Teruji aman terhadap beban hisap angin badai dan kondisi cuaca ekstrem.',
      icon: '/assets/img/icon/wind-shield 1.png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Gelombang Bulat 800',
      code: 'GELOMBANG-BULAT-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '18 mm',
      aplikasi: isEn.value
        ? 'Modern livestock farms, agricultural facilities, classic tropical residences, terrace canopies, and architectural cladding.'
        : 'Bangunan peternakan modern, fasilitas pertanian, hunian tropis klasik, kanopi teras, dan cladding arsitektural.'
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
        ? 'Sharp-threaded SDS screw with elastic synthetic EPDM rubber washer for leak-free fastening to battens.'
        : 'Baut SDS berderat tajam dengan washer karet sintetis EPDM elastis untuk mengikat puncak gelombang ke reng tanpa kebocoran.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Apply a minimum side-lap of 1.5 to 2 corrugation waves for roof slopes under 10 degrees.',
    'Fasten SDS screws on wave crests equipped with EPDM rubber washer rings to prevent water seepage.',
    'Avoid stepping directly on corrugation crests; use wooden crawling boards when working on the roof.',
    'Align screw rows along a guide string line to ensure clean architectural roof aesthetics.'
  ] : [
    'Terapkan overlap tumpangan minimal 1,5 hingga 2 gelombang samping untuk kemiringan atap di bawah 10 derajat.',
    'Gunakan sekrup SDS pada puncak gelombang dengan pelindung ring EPDM washer untuk mencegah rembesan air.',
    'Hindari menginjak langsung puncak gelombang bulat; gunakan papan pijakan tumpu kayu saat proses perakitan di atap.',
    'Pastikan kelurusan baris sekrup mengikuti garis benang panduan untuk menjaga estetika visual atap tetap rapi.'
  ])

  const productData = computed(() => ({
    title: 'Gelombang Bulat',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-gelombang-bulat.webp',
    introBadge: 'KENCANA Sinusoidal Curve Series',
    introHeading: isEn.value
      ? 'Timeless Sinusoidal Wave Design with Extra Strength & Efficient Water Drainage'
      : 'Desain Gelombang Bulat Timeless dengan Kekuatan Ekstra & Pembuangan Air Efisien',
    introDescription: isEn.value
      ? 'Designed with a round sinusoidal corrugated profile for a dynamic look, maintaining roof structural stability, and discharging rainwater smoothly.'
      : 'Dirancang dengan profil gelombang bulat yang memberi tampilan dinamis, membantu menjaga kestabilan atap, dan mengalirkan air hujan dengan lebih lancar.',
    sideImage: '/assets/roofing-walling/atap/gelombang-bulat.png',
    technicalBannerBg: '/assets/roofing-walling/atap/gelombang-bulat-banner.jpg',
    technicalBannerText: isEn.value
      ? 'Sinusoidal wave design provides additional structural rigidity and more efficient rainwater discharge.'
      : 'Design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Gelombang-Bulat.png',
    model3dUrl: '/assets/roofing-walling/atap/Gelombang-Bulat.glb',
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
