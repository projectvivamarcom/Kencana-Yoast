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
    { id: 'Tipe', label: 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: 'Instalasi' }
  ]

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '20 mm' },
    { label: 'Ukuran Daun', value: '385 x 800 mm | 770 x 800 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Genteng Cakra' },
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '20 mm' },
    { label: 'Ukuran 1 Susun', value: '385 x 800 mm' },
    { label: 'Ukuran 2 Susun', value: '770 x 800 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.40 mm' },
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Multi-Wave Capacity',
      title: 'Daya Tampung Air Hujan Lebih Besar & Optimal',
      description:
        'Memiliki banyak gelombang simetris yang memperkuat kekakuan lembaran genteng dalam menampung debit curah hujan deras tropis dan mencegah terjadinya luapan air.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-card-tampungan-clean.png',
      imageAlt: 'Detail Profil Gelombang Genteng Cakra Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Ganda',
      title: 'Sambungan Overlap Rapat Anti-Bocor & Anti-Rembes',
      description:
        'Dilengkapi alur kapiler interlocking presisi tinggi pada bagian sambungan samping, memastikan tidak ada celah air merembes bahkan saat diterpa angin kencang.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlap Genteng Cakra Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Zinium Steel Core',
      title: 'Material Baja Zinium Kuat, Ringan & Bebas Karat',
      description:
        'Dibuat dengan bahan dasar baja lapis Zinium berkekuatan tinggi yang tahan terhadap cuaca ekstrem serta tidak membebani struktur konstruksi atap bangunan.',
      image: '/assets/roofing-walling/genteng/genteng-cakra-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Genteng Cakra Kencana'
    }
  ]

  // Features matching live site (Group-48096725-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Daya tampung air lebih besar',
      description:
        'Aliran pembuangan limpasan air hujan lebih optimal mencegah genangan dan luapan.',
      icon: '/assets/img/icon/rain (3) 1.png'
    },
    {
      id: 'feat-2',
      title: 'Pemasangan lebih praktis & cepat',
      description:
        'Bobot yang lebih ringan memudahkan pemasangan',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-3',
      title: 'Tahan bocor',
      description:
        'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-4',
      title: 'Jarak dan panjuang sesuai pesanan',
      description:
        'Jarak dan panjang dapat disesuaikan dengan kebutuhan rangka atap',
      icon: '/assets/img/icon/width 1.png'
    },
    {
      id: 'feat-5',
      title: 'Tahan Karat',
      description:
        'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-6',
      title: 'Bahan yang ringan',
      description:
        'Bobot ekstra ringan mengurangi beban mati struktur rangka bangunan.',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-7',
      title: 'Beragam pilihan warna',
      description:
        'Tersedia beragam pilihan warna elegan yang selaras dengan konsep hunian.',
      icon: '/assets/img/icon/art 1.png'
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
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Genteng Metal Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Sekrup pengikat kuat pada reng baja ringan dengan karet washer EPDM tahan panas anti-getas.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    },
    {
      name: 'Reng Baja Ringan Kencana (R30 / R32)',
      subtitle: 'Tumpuan Reng Presisi Genteng Metal',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'G550 High-Tensile',
      description:
        'Profil reng baja ringan Zinium berkekuatan tinggi dengan jarak presisi 385 mm untuk dudukan genteng Cakra.',
      specs: [
        { label: 'Material', value: 'Baja Ringan G550 SNI' },
        { label: 'Tinggi', value: '30 mm / 32 mm' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan struktur reng baja ringan Kencana terpasang dengan jarak presisi 385 mm dari as ke as.',
    'Pemasangan lembaran Genteng Cakra dimulai dari sisi kanan bawah menuju ke kiri bawah, kemudian dilanjutkan ke baris atasnya.',
    'Pastikan alur kapiler interlocking menumpang rapat sempurna pada gelombang tumpukan samping.',
    'Ikat lembaran genteng pada reng menggunakan baut SDS Kencana ber-ring EPDM pada lekukan dasar gelombang tanpa mengencangkan berlebihan agar karet tidak rusak.',
    'Tutup pertemuan jurai luar dan puncak atap dengan Nok Genteng Kencana serta rekatkan menggunakan flashing tape jika diperlukan.'
  ]

  const productData = {
    title: 'Genteng Cakra',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/roofing-walling/genteng/hero/hero-cakra.webp',
    introBadge: 'KENCANA High-Capacity Metal Roof',
    introHeading: 'Genteng Metal Profil Multi-Gelombang Kuat Berdaya Tampung Air Hujan Maksimal',
    introDescription:
      'Genteng Cakra KENCANA merupakan genteng metal inovatif dengan profil multi-gelombang lengkung simetris yang kokoh. Dirancang khusus untuk iklim tropis dengan curah hujan tinggi, gelombang genteng Cakra mampu mengalirkan volume air besar dengan lancar tanpa risiko tampias. Tersedia dalam pilihan finishing berpasir alami (rocky) peredam bising serta pilihan warna color coated berkualitas prima.',
    sideImage: '/assets/roofing-walling/genteng/genteng-cakra.png',
    technicalBannerBg: '/assets/roofing-walling/genteng/hero/hero-cakra.webp',
    technicalBannerText:
      'Memiliki banyak gelombang simetris, membuat Genteng Cakra KENCANA kokoh menampung debit air hujan deras dan aman dari kebocoran.',
    technicalDrawingImage: '/assets/img/detil-produk-genteng-cakra.webp',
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
