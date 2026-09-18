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
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G300/G550' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Genteng Cakra KENCANA®' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) SNI 4096:2007' },
    { label: 'Finishing Permukaan', value: 'Taburan Pasir Alami (Rocky Granule) / Color Coated' },
    { label: 'Bentuk Profil', value: 'Multi Gelombang Simetris Berdaya Tampung Tinggi' },
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '20 mm' },
    { label: 'Ukuran Daun', value: '1 Susun (385 x 800 mm) / 2 Susun (770 x 800 mm)' },
    { label: 'Ketebalan Standar', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.50 mm' },
    { label: 'Jarak Reng Rekomendasi', value: '385 mm' },
    { label: 'Sudut Kemiringan Atap', value: '15° – 60°' },
    { label: 'Bobot Lembaran', value: '± 1.5 – 2.0 kg/lembar (Sangat Ringan, 1/10 Genteng Beton)' },
    { label: 'Sertifikasi & Garansi', value: 'SNI 4096:2007, BjLAS AZ100 Resmi Kencana' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Multi-Wave Capacity',
      title: 'Daya Tampung Air Hujan Lebih Besar & Optimal',
      description:
        'Memiliki banyak gelombang simetris yang memperkuat kekakuan lembaran genteng dalam menampung debit curah hujan deras tropis dan mencegah terjadinya luapan air.',
      image: '/assets/img/detil-produk-genteng-cakra.webp',
      imageAlt: 'Detail Profil Gelombang Genteng Cakra Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Kapiler Ganda',
      title: 'Sambungan Overlap Rapat Anti-Bocor & Anti-Rembes',
      description:
        'Dilengkapi alur kapiler interlocking presisi tinggi pada bagian sambungan samping, memastikan tidak ada celah air merembes bahkan saat diterpa angin kencang.',
      image: '/assets/roofing-walling/genteng/genteng-cakra.png',
      imageAlt: 'Genteng Metal Pasir Cakra Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Profil Gelombang Rapat & Ekstra Kuat',
      description:
        'Kerapatan gelombang lengkung simetris memberikan daya dukung beban mekanis yang kokoh sekaligus mempercantik mahkota atap hunian modern.',
      iconName: 'Layers'
    },
    {
      id: 'feat-2',
      title: 'Lapisan Pasir Alami Peredam Suara & Panas',
      description:
        'Varian finishing taburan pasir batu alam efektif mereduksi suara gemuruh rintik air hujan dan meredam pantulan radiasi panas matahari.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Bobot Ringan 1/10 Genteng Beton',
      description:
        'Mengurangi beban mati struktur penopang bangunan secara drastis, sangat aman bagi wilayah rawan gempa dan tanah gambut.',
      iconName: 'Feather'
    },
    {
      id: 'feat-4',
      title: 'Baja Berkualitas Zinium® SNI 4096',
      description:
        'Diproduksi dari baja lapis paduan aluminium-seng berdaya tahan karat puluhan tahun dengan standar jaminan mutu bersertifikasi SNI.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: 'Sistem Kunci Overlap Anti-Bocor',
      description:
        'Alur kapiler pada sayap samping memutus gaya hisap air hujan, menjaga loteng rumah selalu kering dan bebas bocor sepanjang musim.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-6',
      title: 'Pilihan Warna Elegan & Tahan Pudar',
      description:
        'Tersedia dalam spektrum warna atap favorit Indonesia seperti Merah Merapi, Biru Bromo, Hijau Borneo, hingga Hitam Rumbai yang tahan lumut.',
      iconName: 'Sparkles'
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
        { label: 'Material', value: 'Zinium® AZ100 SNI' },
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
        'Profil reng baja ringan Zinium® berkekuatan tinggi dengan jarak presisi 385 mm untuk dudukan genteng Cakra.',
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
    parentCategoryUrl: '/products',
    subCategory: 'Genteng',
    subCategoryUrl: '/sub-produk-roofing-wailling-genteng',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® High-Capacity Metal Roof',
    introHeading: 'Genteng Metal Profil Multi-Gelombang Kuat Berdaya Tampung Air Hujan Maksimal',
    introDescription:
      'Genteng Cakra KENCANA® merupakan genteng metal inovatif dengan profil multi-gelombang lengkung simetris yang kokoh. Dirancang khusus untuk iklim tropis dengan curah hujan tinggi, gelombang genteng Cakra mampu mengalirkan volume air besar dengan lancar tanpa risiko tampias. Tersedia dalam pilihan finishing berpasir alami (rocky) peredam bising serta pilihan warna color coated berkualitas prima.',
    sideImage: '/assets/roofing-walling/genteng/genteng-cakra.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Memiliki banyak gelombang simetris, membuat Genteng Cakra KENCANA® kokoh menampung debit air hujan deras dan aman dari kebocoran.',
    technicalDrawingImage: '/assets/img/detil-produk-genteng-cakra.webp',
    model3dUrl: '/assets/roofing-walling/genteng/genteng-cakra.png',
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
