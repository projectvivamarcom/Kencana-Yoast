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

export const useGentengCakraProduct = () => {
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
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '25 mm' },
    { label: 'Ukuran', value: '(770×800) mm\n(385×800) mm' },
    { label: 'Ketebalan', value: '(0.25 – 0.40) mm' },
  ]

  // Parameter specifications
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G300',
      note: '*Semua tipe genteng dapat dicustom lapisan pasir batuan alam'
    },
    {
      label: 'SNI Bahan',
      value: '4096:2007'
    },
    {
      label: 'Tipe Daun',
      value: '2x4 (8 Daun) & 1x4 (4 Daun)'
    },
    {
      label: 'Sudut Kemiringan',
      value: '5° Maksimal 60°'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: 'Jarak Reng',
      value: '385 mm (Jarak Reng Standar Presisi)'
    }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Multi-Wave Capacity',
      title: 'Profil gelombang ekstra kuat',
      description:
        'Memiliki banyak gelombang simetris yang memperkuat kekakuan lembaran genteng dalam menampung debit curah hujan deras tropis dan mencegah terjadinya luapan air.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card1.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Cakra Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Ganda',
      title: 'Sambungan rapat antibocor',
      description:
        'Dilengkapi alur kapiler interlocking presisi tinggi pada bagian sambungan samping, memastikan tidak ada celah air merembes bahkan saat diterpa angin kencang.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card2.webp',
      imageAlt: 'Sambungan Overlap Genteng Cakra Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Zinium Steel Core',
      title: 'Daya alir optimal',
      description:
        'Dibuat dengan bahan dasar baja lapis Zinium berkekuatan tinggi yang tahan terhadap cuaca ekstrem serta tidak membebani struktur konstruksi atap bangunan.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-showcase-card3.webp',
      imageAlt: 'Daya Alir Genteng Cakra Kencana',
      fit: 'cover'
    }
  ]

  // Features matching live site (Group-48096725-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Pemasangan Cepat & Praktis',
      description: '',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-2',
      title: 'Lebih Ringan & Hemat Struktur',
      description: 'Genteng Beton: ± 60 – 75 kg/m²\nGenteng Cakra KENCANA: ± 10–15 kg/m²',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-3',
      title: 'Anti Bocor & Tahan Karat, Tahan Panas, Redam Suara',
      description: '',
      icon: '/assets/img/icon/shield (6) 1.png'
    },
    {
      id: 'feat-4',
      title: 'Hemat Biaya Pemasangan & Biaya Konstruksi Rangka Atap Hingga 50%',
      description: '',
      icon: '/assets/img/icon/money-2 1 [Vectorized].png'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Genteng Cakra 1 Susun (1x4 Daun)',
      code: 'CKR-1S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '20 mm',
      aplikasi: '385 x 800 mm — Fleksibel untuk bidang atap bersudut curam, kanopi, atau atap dormer.'
    },
    {
      name: 'Genteng Cakra 2 Susun (2x4 Daun)',
      code: 'CKR-2S-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '20 mm',
      aplikasi: '770 x 800 mm — Paling populer untuk rumah tinggal, villa, dan ruko, instalasi lebih cepat dan sambungan lebih sedikit.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Nok Genteng Metal Kencana',
      subtitle: 'Bubungan Nok Atap Berpasir / Polos',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      badge: 'Matching Profile',
      description:
        'Penutup bubungan genteng metal dengan lekukan pas menutup rapat pertemuan puncak genteng Cakra dari tempias air.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Tipe', value: 'Nok Cakra Berpasir / Color' }
      ]
    },
    {
      name: 'Nok Bulat Kencana (Round Ridge)',
      subtitle: 'Bubungan Nok Setengah Lingkaran',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      badge: 'Classic Ridge',
      description:
        'Pilihan nok melengkung aerodinamis memberikan kesan atap klasik tradisional yang rapi dan elegan.',
      specs: [
        { label: 'Lebar Profil', value: '230 mm' },
        { label: 'Finishing', value: 'Matching Warna Atap' }
      ]
    },
    {
      name: 'Drywall Screw',
      subtitle: 'Sekrup Pengikat Drywall / Gypsum',
      image: '/assets/roofing-walling/aksesoris/drywall-screw.png',
      badge: 'Phosphate Coated',
      description:
        'Sekrup ini biasanya memiliki ulir yang lebih dalam dan titik yang tajam, serta seringkali dilapis fosfat untuk mencegah korosi.',
      specs: [
        { label: 'Ukuran', value: '8 x 3 | 6 x 1 1/2”\n6 x 2 | 6 x 1 1/4”' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan struktur reng baja ringan Kencana terpasang dengan jarak presisi 385 mm dari as ke as.',
    'Pemasangan lembaran Genteng Cakra dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke baris atasnya.',
    'Pastikan alur kapiler interlocking menumpang rapat sempurna pada gelombang tumpukan samping.',
    'Ikat lembaran genteng pada reng menggunakan baut SDS ber-ring EPDM pada lekukan dasar gelombang tanpa mengencangkan berlebihan agar karet tidak rusak.',
    'Tutup pertemuan jurai luar dan puncak atap dengan Nok Genteng Kencana serta rekatkan menggunakan flashing tape jika diperlukan.'
  ]

  const productData = {
    title: 'Genteng Cakra',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-cakra.webp',
    introBadge: 'KENCANA High-Capacity Metal Roof',
    introHeading: 'Genteng Metal Profil Multi-Gelombang Kuat Berdaya Tampung Air Hujan Maksimal',
    introDescription:
      'Memiliki banyak gelombang yang mendukung kekuatan profil atap dalam mengalirkan air hujan dan membantu meminimalkan risiko kebocoran.',
    sideImage: '/assets/roofing-walling/genteng/genteng-cakra.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/banner-genteng-cakra.jpg',
    technicalBannerText:
      'Memiliki banyak gelombang simetris, membuat Genteng Cakra KENCANA kokoh menampung debit air hujan deras dan aman dari kebocoran.',
    technicalDrawingImage: '/assets/roofing-walling/genteng/spek-genteng-cakra.png',
    model3dUrl: '/assets/roofing-walling/genteng/Genteng-Cakra.glb',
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
