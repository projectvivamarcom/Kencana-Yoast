import { getNeutralColorSwatches } from '~/composables/useRoofingColors'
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

export const useKanalCProduct = () => {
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
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Advantages' : 'Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' }
  ])

  const colorSwatches: ColorSwatchItem[] = getNeutralColorSwatches()

  // Showcase items matching Excel (3 HTML cards)
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Precision C-Profile' : 'Profil C presisi',
      image: '/assets/struktural/showcase-kanal-c-kokoh.webp',
      imageAlt: isEn.value ? 'Sturdier structure KENCANA C-Channel' : 'Struktur lebih kokoh Kanal C KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Optimal Protective Coating' : 'Lapisan pelindung optimal',
      image: '/assets/struktural/showcase-kanal-c-az100.webp',
      imageAlt: isEn.value ? 'Aluminium-Zinc (AZ) 100 Coated' : 'Berlapis Aluminium-Zinc (AZ) 100',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Sturdy Truss Structure' : 'Struktur rangka kokoh',
      image: '/assets/struktural/showcase-kanal-c-tahan-karat.webp',
      imageAlt: isEn.value ? 'Rust Resistant' : 'Tahan karat',
      fit: 'cover'
    }
  ])

  // Top 4-Column Dimension Metrics Bar matching Image 1
  const dimensionMetrics = computed(() => [
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '6 Meters' : '6 Meter' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.45 – 1.00) mm' },
    { label: isEn.value ? 'Material Standard' : 'SNI Bahan', value: '4096:2019' },
    { label: isEn.value ? 'Profile Standard' : 'SNI Profil', value: 'SNI 8399:2017' }
  ])

  // Key core specs matching Image 1
  const coreSpecs = computed(() => [
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '6 Meters' : '6 Meter' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.45 – 1.00) mm' },
    { label: isEn.value ? 'Material Standard' : 'SNI Bahan', value: '4096:2019' },
    { label: isEn.value ? 'Profile Standard' : 'SNI Profil', value: 'SNI 8399:2017' }
  ])

  // Key metrics for components requiring RoofingMetric[] - dimension bar
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '6 Meters' : '6 Meter' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.45 – 1.00) mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: 'C75 & C80 mm' },
    { label: isEn.value ? 'Steel Material' : 'Bahan Baja', value: 'Zinium® G550' }
  ])

  // Parameter specifications (right side beside 3D viewer) matching Image 1
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Profile Type' : 'Tipe Profil',
      value: isEn.value ? 'C-Channel C75 | C-Channel C75 Classic | C-Channel C80' : 'Kanal C75 | Kanal C75 Klasik | Kanal C80'
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Bahan',
      value: '4096:2019'
    },
    {
      label: isEn.value ? 'Profile Standard' : 'SNI Profil',
      value: 'SNI 8399:2017'
    },
    {
      label: isEn.value ? 'Coating Protection' : 'Lapisan Pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: isEn.value ? 'Yield Strength' : 'Kekuatan Leleh',
      value: isEn.value ? 'Minimum Yield Strength 5500 kg/cm² (G550)' : 'Tegangan Leleh Minimum 5500 kg/cm² (G550)'
    },
    {
      label: isEn.value ? 'Structural Application' : 'Aplikasi Struktur',
      value: isEn.value ? 'Roof Trusses, Purlins, & Beams' : 'Kuda-Kuda Rangka Atap, Gording, & Balok'
    }
  ])

  // The 4 Keunggulan from Image 2
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Zinc-Aluminium Coated Steel Material' : 'Material Baja Lapis Zinc–Aluminium',
      description: '',
      iconName: 'layer 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Rust & Termite Resistant' : 'Tahan Karat & Rayap',
      description: '',
      iconName: 'shield (6) 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'More Economical Than Timber' : 'Lebih Hemat daripada Kayu',
      description: isEn.value ? 'Long-term cost savings due to minimal maintenance.' : 'Hemat biaya jangka panjang karena minim perawatan.',
      iconName: 'money-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Free Consultation & Roof Truss Structural Calculation Estimation' : 'Free Jasa Konsultasi & Estimasi Perhitungan Struktur Rangka Atap',
      description: '',
      iconName: 'software 1.png'
    }
  ])

  // Types list matching Image 1 dimensional specifications
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Kanal C75 (0.45 – 1.00 mm)',
      code: 'TRUSS-C75',
      lebarEfektif: isEn.value ? '75 mm (Web Width)' : '75 mm (Lebar Badan / Web)',
      tinggiGelombang: isEn.value ? '24 / 26 mm (Flange Width)' : '24 / 26 mm (Sayap Flens)',
      aplikasi: isEn.value
        ? '6-meter length — Ideal choice for main roof trusses of residential homes, shophouses, housing estates, and standard span buildings.'
        : 'Panjang 6 Meter — Pilihan ideal untuk rangka kuda-kuda utama rumah tinggal, ruko, perumahan, dan gedung berbentang standar.'
    },
    {
      name: 'Kanal C75 Klasik (0.45 – 1.00 mm)',
      code: 'TRUSS-C75-KLS',
      lebarEfektif: isEn.value ? '75 mm (Web Width)' : '75 mm (Lebar Badan / Web)',
      tinggiGelombang: isEn.value ? '33 / 35 mm (Flange Width)' : '33 / 35 mm (Sayap Flens)',
      aplikasi: isEn.value
        ? '6-meter length — Extra wide flange provides greater driving clearance for SDS screws and solid grip.'
        : 'Panjang 6 Meter — Flens sayap ekstra lebar memberikan ruang pemasangan sekrup SDS yang lebih leluasa dan cengkeraman mantap.'
    },
    {
      name: 'Kanal C80 (0.45 – 1.00 mm)',
      code: 'TRUSS-C80',
      lebarEfektif: isEn.value ? '80 mm (Web Width)' : '80 mm (Lebar Badan / Web)',
      tinggiGelombang: isEn.value ? '28 / 30 mm (Flange Width)' : '28 / 30 mm (Sayap Flens)',
      aplikasi: isEn.value
        ? '6-meter length — Extra sturdy profile for wide-span roof trusses, sports facilities, and heavy tile support (concrete/ceramic).'
        : 'Panjang 6 Meter — Profil ekstra kokoh untuk struktur rangka kuda-kuda bentang lebar, gedung olahraga, dan tumpuan genteng berat (keramik/beton).'
    }
  ])

  // Compatible accessories matching user request & original catalog
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: isEn.value ? 'Official Fastener' : 'Fastener Resmi',
      description: isEn.value
        ? 'Self Drilling Screws (SDS), also called TEK screws, are similar to sheet metal screws but feature a drill-bit point that drills its own pilot hole.'
        : 'Self Drilling Screw (SDS),juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung ‘model mata bor’ yang mengebor sendiri lubang pilotnya.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '8 x 13 | 12 x 20\n12 x 45 | 12 x 50' }
      ]
    }
  ])

  // Installation steps
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure ring beam concrete supports are level (waterpass) and have achieved optimal compressive strength before truss assembly begins.',
    'Assemble C-Channel profiles according to the truss engineering blueprint using proper standard Self Drilling Screws (SDS).',
    'Erect truss frames and install temporary bracing before installing permanent wind bracing.',
    'Fasten truss heels to the concrete ring beam using L-brackets and construction-grade dynabolts.',
    'Install asymmetrical battens perpendicularly across C-Channel rafters with batten spacing according to the selected roofing tile type.'
  ] : [
    'Pastikan balok tumpuan ring balk beton telah rata (waterpass) dan mencapai kuat tekan optimal sebelum perakitan rangka dimulai.',
    'Rakit profil Kanal C sesuai gambar rencana kerja truss engineering menggunakan sekrup Drilling Screw (SDS) ukuran standar yang tepat.',
    'Dirikan rangka kuda-kuda dan pasang pengaku sementara (bracing) sebelum memasang ikatan angin (wind bracing) permanen.',
    'Kencangkan kaki kuda-kuda ke balok cincin beton menggunakan bracket plat L dan dynabolt berkualitas berstandar konstruksi.',
    'Pasang reng asimetris secara tegak lurus melintang di atas kasau Kanal C dengan modul jarak reng sesuai tipe penutup atap yang digunakan.'
  ])

  // Core Product Data strictly reflecting original page assets
  const productData = computed(() => ({
    title: 'Kanal C',
    category: 'Kanal C',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Lightweight Steel Frame' : 'Rangka Baja Ringan',
    subCategoryUrl: '/produk-struktural-rangkaatap',
    heroBgImage: '/assets/img/herokanalcc.jpg',
    horizontalProductImage: '/assets/struktural/prod-kanal-c-clean.png',
    introBadge: 'KENCANA Structural Series — SNI 4096:2019 & SNI 8399:2017',
    introHeading: 'Kanal C (Truss) KENCANA',
    introDescription: isEn.value
      ? 'Engineered as the primary component for lightweight steel framing with precise thickness and verified quality to deliver strong and stable structures. Ideal for roof framing and trusses requiring precision, durability, and long-term performance.'
      : 'Dirancang sebagai komponen utama rangka baja ringan dengan ketebalan pasti dan kualitas terukur untuk memberikan struktur yang kuat dan stabil. Cocok digunakan pada rangka atap dan kuda-kuda baja ringan yang membutuhkan presisi, ketahanan, dan performa jangka panjang.',
    sideImage: '/assets/struktural/prod-kanal-c-clean.png',
    technicalBannerBg: '/assets/struktural/hero-kanal-c-render.webp',
    technicalBannerText: isEn.value
      ? 'Profiles feature stiffening ribs, making the product stronger and more robust'
      : 'Profil memiliki rusuk pengaku, sehingga kekuatan produk lebih kuat dan kokoh',
    technicalDrawingImage: '/assets/struktural/spek-kanal-c-teknis.png',
    model3dUrl: '/assets/struktural/Kanal-C.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }))

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    showcaseItems,
    dimensionMetrics,
    coreSpecs,
    keyMetrics,
    specDetails,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
