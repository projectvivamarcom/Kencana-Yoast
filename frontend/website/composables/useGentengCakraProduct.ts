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

export const useGentengCakraProduct = () => {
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

  // Key metrics 4-column bar
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '800 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '25 mm' },
    { label: isEn.value ? 'Dimensions' : 'Ukuran', value: '(770×800) mm\n(385×800) mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.25 – 0.40) mm' }
  ])

  // Parameter specifications
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G300',
      note: isEn.value
        ? '*All metal tile types can be customized with natural stone granule coating'
        : '*Semua tipe genteng dapat dicustom lapisan pasir batuan alam'
    },
    {
      label: isEn.value ? 'Material SNI' : 'SNI Bahan',
      value: '4096:2007'
    },
    {
      label: isEn.value ? 'Tile Leaf Pattern' : 'Tipe Daun',
      value: isEn.value ? '2x4 (8 Leaves) & 1x4 (4 Leaves)' : '2x4 (8 Daun) & 1x4 (4 Daun)'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Minimum – 60° Maximum' : '5° Maksimal 60°'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan pelindung',
      value: isEn.value ? 'Zinc – Aluminium (Zinium)' : 'Zinc – Aluminium'
    },
    {
      label: isEn.value ? 'Batten Spacing' : 'Jarak Reng',
      value: isEn.value ? '385 mm (Standard Precision Batten Spacing)' : '385 mm (Jarak Reng Standar Presisi)'
    }
  ])

  // Showcase Cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: 'Multi-Wave Capacity',
      title: isEn.value ? 'Extra Strong Wave Profile' : 'Profil gelombang ekstra kuat',
      description: isEn.value
        ? 'Features multiple symmetrical waves that enhance sheet rigidity to accommodate heavy tropical rain and prevent water overflow.'
        : 'Memiliki banyak gelombang simetris yang memperkuat kekakuan lembaran genteng dalam menampung debit curah hujan deras tropis dan mencegah terjadinya luapan air.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card1.png',
      imageAlt: isEn.value ? 'Cakra Metal Tile Wave Profile Detail Kencana' : 'Detail Profil Gelombang Genteng Cakra Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: isEn.value ? 'Dual Capillary Groove' : 'Alur Kapiler Ganda',
      title: isEn.value ? 'Watertight Leak-Proof Seam' : 'Sambungan rapat antibocor',
      description: isEn.value
        ? 'Equipped with precision interlocking capillary grooves on side joints, ensuring zero water infiltration even under strong winds.'
        : 'Dilengkapi alur kapiler interlocking presisi tinggi pada bagian sambungan samping, memastikan tidak ada celah air merembes bahkan saat diterpa angin kencang.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card2.jpg',
      imageAlt: isEn.value ? 'Cakra Metal Tile Overlap Seam Kencana' : 'Sambungan Overlap Genteng Cakra Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Zinium Steel Core',
      title: isEn.value ? 'Optimal Flow Rate' : 'Daya alir optimal',
      description: isEn.value
        ? 'Crafted from high-strength Zinium-coated steel that withstands extreme weather without overburdening building roof structures.'
        : 'Dibuat dengan bahan dasar baja lapis Zinium berkekuatan tinggi yang tahan terhadap cuaca ekstrem serta tidak membebani struktur konstruksi atap bangunan.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card3.png',
      imageAlt: isEn.value ? 'Cakra Metal Tile Optimal Flow Rate Kencana' : 'Daya Alir Genteng Cakra Kencana',
      fit: 'cover',
      position: 'scale-125 object-right'
    }
  ])

  // Features matching live site (Group-48096725-scaled.png)
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Fast & Practical Installation' : 'Pemasangan Cepat & Praktis',
      description: '',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Lighter & Structurally Economical' : 'Lebih Ringan & Hemat Struktur',
      description: isEn.value
        ? 'Concrete Tiles: ± 60 – 75 kg/m²\nKENCANA Cakra Tile: ± 10–15 kg/m²'
        : 'Genteng Beton: ± 60 – 75 kg/m²\nGenteng Cakra KENCANA: ± 10–15 kg/m²',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Leak-Proof, Rust-Resistant, Heat-Insulating & Sound-Dampening' : 'Anti Bocor & Tahan Karat, Tahan Panas, Redam Suara',
      description: '',
      icon: '/assets/img/icon/shield (6) 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Saves Installation & Roof Truss Costs up to 50%' : 'Hemat Biaya Pemasangan & Biaya Konstruksi Rangka Atap Hingga 50%',
      description: '',
      icon: '/assets/img/icon/money-2 1 [Vectorized].png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Genteng Cakra 1-Tier (1x4 Leaves)' : 'Genteng Cakra 1 Susun (1x4 Daun)',
      code: 'CKR-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '20 mm',
      aplikasi: isEn.value
        ? '385 x 800 mm — Flexible for steep roof slopes, canopies, or dormer roofs.'
        : '385 x 800 mm — Fleksibel untuk bidang atap bersudut curam, kanopi, atau atap dormer.'
    },
    {
      name: isEn.value ? 'Genteng Cakra 2-Tier (2x4 Leaves)' : 'Genteng Cakra 2 Susun (2x4 Daun)',
      code: 'CKR-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '20 mm',
      aplikasi: isEn.value
        ? '770 x 800 mm — Most popular for residences, villas, and shophouses with faster installation and fewer joints.'
        : '770 x 800 mm — Paling populer untuk rumah tinggal, villa, dan ruko, instalasi lebih cepat dan sambungan lebih sedikit.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Kencana Metal Tile Ridge Cap' : 'Nok Genteng Metal Kencana',
      subtitle: isEn.value ? 'Stone-Coated / Color Coated Ridge Cap' : 'Bubungan Nok Atap Berpasir / Polos',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Matching Profile',
      description: isEn.value
        ? 'Metal tile ridge cap that fits snugly over the apex of Cakra roof tiles, sealing out rain splash.'
        : 'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Cakra dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: isEn.value ? 'Type' : 'Tipe', value: isEn.value ? 'Stone-Coated / Color Coated Cakra Ridge Cap' : 'Nok Cakra Berpasir / Color' }
      ]
    },
    {
      name: isEn.value ? 'Kencana Round Ridge Cap' : 'Nok Bulat Kencana (Round Ridge)',
      subtitle: isEn.value ? 'Semicircular Ridge Cap' : 'Bubungan Nok Setengah Lingkaran',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Ridge',
      description: isEn.value
        ? 'Aerodynamic curved ridge cap delivering a neat, elegant traditional classic roof appearance.'
        : 'Pilihan nok melengkung aerodinamis memberikan kesan atap klasik tradisional yang rapi dan elegan.',
      specs: [
        { label: isEn.value ? 'Profile Width' : 'Lebar Profil', value: '230 mm' },
        { label: isEn.value ? 'Finishing' : 'Finishing', value: isEn.value ? 'Matching Roof Color' : 'Matching Warna Atap' }
      ]
    },
    {
      name: 'Drywall Screw',
      subtitle: isEn.value ? 'Drywall / Gypsum Fastener Screw' : 'Sekrup Pengikat Drywall / Gypsum',
      image: '/assets/roofing-walling/aksesoris/drywall-screw.png',
      badge: 'Phosphate Coated',
      description: isEn.value
        ? 'These screws typically feature deeper threads and sharp points, often phosphate-coated to prevent corrosion.'
        : 'Sekrup ini biasanya memiliki ulir yang lebih dalam dan titik yang tajam, serta seringkali dilapis fosfat untuk mencegah korosi.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '8 x 3 | 6 x 1 1/2”\n6 x 2 | 6 x 1 1/4”' }
      ]
    }
  ])

  // Step-by-step installation instructions
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure Kencana lightweight steel battens are installed with precision spacing of 385 mm center-to-center.',
    'Install Cakra tile sheets starting from the bottom right towards the bottom left, then continue to the rows above.',
    'Ensure the interlocking capillary grooves nest snugly and securely on the adjacent side wave.',
    'Fasten tile sheets to battens using SDS screws with EPDM washers driven into wave valleys without overtightening.',
    'Cover roof hip junctions and ridge peaks with Kencana Ridge Caps and seal with flashing tape if required.'
  ] : [
    'Pastikan struktur reng baja ringan Kencana terpasang dengan jarak presisi 385 mm dari as ke as.',
    'Pemasangan lembaran Genteng Cakra dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke baris atasnya.',
    'Pastikan alur kapiler interlocking menumpang rapat sempurna pada gelombang tumpukan samping.',
    'Ikat lembaran genteng pada reng menggunakan baut SDS ber-ring EPDM pada lekukan dasar gelombang tanpa mengencangkan berlebihan agar karet tidak rusak.',
    'Tutup pertemuan jurai luar dan puncak atap dengan Nok Genteng Kencana serta rekatkan menggunakan flashing tape jika diperlukan.'
  ])

  const productData = computed(() => ({
    title: 'Genteng Cakra',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    subCategory: isEn.value ? 'Roof Tiles' : 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-cakra.webp',
    introBadge: 'KENCANA High-Capacity Metal Roof',
    introHeading: isEn.value
      ? 'Strong Multi-Wave Profile Metal Roof Tile with Maximum Rainwater Discharge Capacity'
      : 'Genteng Metal Profil Multi-Gelombang Kuat Berdaya Tampung Air Hujan Maksimal',
    introDescription: isEn.value
      ? 'Features multiple corrugation waves that enhance roof profile strength for discharging rainwater and helping minimize leak risks.'
      : 'Memiliki banyak gelombang yang mendukung kekuatan profil atap dalam mengalirkan air hujan dan membantu meminimalkan risiko kebocoran.',
    sideImage: '/assets/roofing-walling/genteng/genteng-cakra.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/banner-genteng-cakra.jpg',
    technicalBannerText: isEn.value
      ? 'Featuring multiple symmetrical waves, KENCANA Cakra Metal Tiles reliably accommodate heavy tropical rainfall and protect against leaks.'
      : 'Memiliki banyak gelombang simetris, membuat Genteng Cakra KENCANA kokoh menampung debit air hujan deras dan aman dari kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/genteng/spek-genteng-cakra.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Cakra.glb',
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
