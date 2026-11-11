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

export const useTrimlockProduct = () => {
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
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.70 mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang', value: 'Custom' }
  ])

  // Parameter specifications (pure HTML table)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material' : 'Bahan',
      value: 'Zinium, Zincalume, Colorbond, Kirana, & Perisai'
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
      image: '/assets/roofing-walling/atap/trimlock-showcase-card1.webp',
      imageAlt: isEn.value ? 'Trimlock Roofing Kencana' : 'Atap Trimlock Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Heavy-Duty Fastening & High Strength' : 'Pengikat kuat dan ketahanan tinggi',
      image: '/assets/roofing-walling/atap/trimlock-showcase-card2.webp',
      imageAlt: isEn.value ? 'Heavy-Duty Fastening Trimlock Kencana' : 'Pengikat kuat dan ketahanan tinggi Trimlock Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Optimal Flow Rate' : 'Daya alir optimal',
      image: '/assets/roofing-walling/atap/trimlock-showcase-card3.webp',
      imageAlt: isEn.value ? 'Optimal Flow Rate Trimlock Kencana' : 'Daya Alir Trimlock Kencana',
      fit: 'cover'
    }
  ])

  // Features matching live site (Group-48096728-scaled.png)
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
      title: isEn.value ? 'Easy Installation' : 'Pemasangan mudah',
      description: isEn.value
        ? 'Fast, easy, and labor-efficient installation process'
        : 'Pemasangan cepat, mudah dan efisien',
      icon: '/assets/img/icon/setting 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Interlocking Overlap System' : 'Sistem tumpangan',
      description: isEn.value
        ? 'Overlapping system that nests tightly with closed angles'
        : 'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      icon: '/assets/img/icon/Union-1.png'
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
      title: isEn.value ? 'Rust Resistant' : 'Tahan karat',
      description: isEn.value
        ? 'Manufactured with high-grade premium materials'
        : 'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'High Wind Load Resistance' : 'Menahan beban angin yang cukup kuat',
      description: isEn.value
        ? 'Concealed fixing strap system holds sheets securely across the entire span, verified storm suction safe.'
        : 'Sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.',
      icon: '/assets/img/icon/wind-shield 1.png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Trimlock 760',
      code: 'TRIMLOCK-760',
      lebarEfektif: '760 mm',
      tinggiGelombang: '30 mm',
      aplikasi: isEn.value
        ? 'Wide-span industrial buildings, manufacturing plants, logistics warehouses, and commercial facilities.'
        : 'Bangunan industri bentang lebar, pabrik manufaktur, gudang logistik, dan fasilitas komersial.'
    }
  ])

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Purlin Fastener Screw' : 'Sekrup Pengikat Klip ke Gording',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Coated',
      description: isEn.value
        ? 'Certified self-drilling screw with Ruspert anti-corrosion coating to attach Trimlock clips to purlins.'
        : 'Sekrup pengebor mandiri bersertifikasi dengan lapisan anti karat Ruspert untuk mengikat klip Trimlock ke purlin gording.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 20 mm / 50 mm' },
        { label: isEn.value ? 'Coating' : 'Lapisan', value: isEn.value ? 'Tropical Anti-Corrosion Ruspert' : 'Ruspert Anti Karat Tropis' }
      ]
    },
    {
      name: isEn.value ? 'Thermal & Acoustic Shield Insulation' : 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description: isEn.value
        ? 'Double-sided aluminium bubble foil insulation to maintain cool indoor temperatures in factory buildings and dampen rain sound.'
        : 'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan pabrik serta meredam suara hujan.',
      specs: [
        { label: isEn.value ? 'Type' : 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: isEn.value ? 'Efficiency' : 'Efisiensi', value: isEn.value ? 'Reduces Temp up to 8°C' : 'Meredam Suhu s/d 8°C' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Mount the first Trimlock locking clip onto the purlin with precision spacing using SDS screws.',
    'Position the first Trimlock sheet and press the roof rib onto the locking clip until it clicks firmly into place.',
    'Engage the adjacent sheet over the overlap rib and clamp down uniformly from ridge peak to gutter.',
    'Inspect seam line straightness and clip tightness across the entire roof span.'
  ] : [
    'Pasang klip pengunci Trimlock pertama pada gording dengan jarak presisi menggunakan sekrup SDS.',
    'Posisikan lembaran Trimlock pertama dan tekan rusuk atap ke klip pengunci hingga terdengar bunyi klik rapat.',
    'Kaitkan lembaran berikutnya pada rusuk tumpangan dan jepit secara seragam dari ujung bubungan menuju talang air.',
    'Periksa kelurusan garis sambungan dan kekencangan klip pengikat sepanjang bentang atap.'
  ])

  const productData = computed(() => ({
    title: 'Trimlock',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-trimlock.webp',
    introBadge: 'KENCANA Concealed Boltless Series',
    introHeading: isEn.value
      ? 'Concealed Boltless Clip System Roof Without Piercing Screws for Maximum Protection'
      : 'Atap Boltless Sistem Klip Tersembunyi Bebas Pelubangan Baut untuk Perlindungan Maksimal',
    introDescription: isEn.value
      ? 'Lightweight steel roofing solution with a concealed fastener system that helps minimize the risk of leakage, ideal for modern minimalist low-slope and flat roofs.'
      : 'Solusi atap baja ringan dengan sistem pengunci tersembunyi yang membantu meminimalkan risiko kebocoran, cocok untuk atap datar bergaya modern minimalis.',
    sideImage: '/assets/roofing-walling/atap/trimlock.png',
    technicalBannerBg: '/assets/roofing-walling/atap/trimlock-banner.webp',
    technicalBannerText: isEn.value
      ? 'Equipped with a concealed fixing system without exposed screws, helping reduce the risk of leakage.'
      : 'Dilengkapi sistem penguncian tersembunyi (concealed fixing) tanpa sekrup, membantu mengurangi risiko kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Trimlock.png',
    model3dUrl: '/assets/roofing-walling/atap/Trimlock.glb',
    installationVideoUrl: 'https://youtu.be/iQbOzCHR7A4?si=9u2US4n_euqGNc49'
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
