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

export const useNokGentengProduct = () => {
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
    { label: 'Lebar Profil', value: '230 mm' },
    { label: 'Panjang Standar', value: '3 Meter' },
    { label: 'Tebal Standar', value: '0.25 – 0.50 mm' },
    { label: 'Bahan Material', value: 'Zinium® G300/G550' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Nok Genteng Metal KENCANA®' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) SNI 4096:2007' },
    { label: 'Lapisan Pelindung', value: 'BjLAS AZ100 Resmi Kencana' },
    { label: 'Finishing Permukaan', value: 'Color Coated Glossy & Taburan Pasir Batu Alam (Rocky)' },
    { label: 'Lebar Profil', value: '230 mm' },
    { label: 'Tinggi Sayap & Puncak', value: '30 mm (Sayap) / 97 mm (Sisi Miring)' },
    { label: 'Panjang Standar', value: '3 Meter' },
    { label: 'Pilihan Ketebalan', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' },
    { label: 'Fungsi Utama', value: 'Penutup puncak bubungan dan jurai luar pada atap genteng metal' },
    { label: 'Kompatibilitas Genteng', value: 'Genteng Klasik, Genteng Cakra, Genteng Rocky, Genteng Tora-Tora' },
    { label: 'Sertifikasi Mutu', value: 'SNI 4096:2007 & SNI 8399:2017' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Genteng Metal Match',
      title: 'Dirancang Khusus Menutup Puncak Atap Genteng Metal',
      description:
        'Bentuk sudut dan sayap nok yang disesuaikan secara akurat dengan kemiringan atap genteng metal, memberikan kerapatan sempurna pada pertemuan puncak serta jurai luar bangunan hunian.',
      image: '/assets/roofing-walling/aksesoris/spek-nok-genteng.png',
      imageAlt: 'Diagram Spesifikasi Nok Genteng Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Weatherproof Shield',
      title: 'Perlindungan Total dari Tempias Air Hujan & Debu',
      description:
        'Mencegah air hujan angin menerobos ke bagian bawah rangka atap sekaligus mempercantik garis estetika arsitektur mahkota atap bangunan Anda.',
      image: '/assets/roofing-walling/aksesoris/nok-genteng.png',
      imageAlt: 'Nok Genteng Metal Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Tutup Rapat Bubungan Genteng',
      description:
        'Menutup celah di puncak atap genteng secara kokoh dan rapat sehingga terbebas dari tempias air, kebocoran, serta gangguan hewan pengerat.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-2',
      title: 'Tersedia Varian Berpasir & Warna Halus',
      description:
        'Hadir dalam pilihan warna cat Zinium® dan finishing taburan pasir batu alam (rocky) yang selaras dengan jenis genteng yang dipasang.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-3',
      title: 'Baja Lapis Zinium® SNI 4096:2007',
      description:
        'Material bermutu tinggi dengan lapisan AZ100 yang terbukti tahan karat puluhan tahun di bawah iklim tropis Indonesia.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-4',
      title: 'Bobot Ringan & Aman Terhadap Gempa',
      description:
        'Memiliki bobot yang sangat ringan dibanding nok keramik atau beton konvensional, mengurangi beban mati konstruksi atap.',
      iconName: 'Feather'
    },
    {
      id: 'feat-5',
      title: 'Pemasangan Cepat & Presisi',
      description:
        'Panjang modul 3 meter memudahkan penanganan para tukang di atas rangka atap dan meminimalkan sambungan lembaran.',
      iconName: 'Layers'
    },
    {
      id: 'feat-6',
      title: 'Anti Jamur, Lumut & Rayap',
      description:
        'Material anorganik tidak lapuk, tidak mudah ditumbuhi kerak jamur, serta aman dari risiko rayap.',
      iconName: 'Droplets'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Nok Genteng Polos / Color Coated (3M)',
      code: 'NOK-GTG-CLR-3M',
      lebarEfektif: '230 mm',
      tinggiGelombang: '30 mm',
      aplikasi: 'Panjang 3 Meter — Cocok untuk genteng metal tipe Klasik dan finishing warna halus mengkilap.'
    },
    {
      name: 'Nok Genteng Berpasir / Rocky (3M)',
      code: 'NOK-GTG-RCK-3M',
      lebarEfektif: '230 mm',
      tinggiGelombang: '30 mm',
      aplikasi: 'Panjang 3 Meter — Dilengkapi taburan pasir batu alam alami, serasi untuk Genteng Rocky dan Cakra Berpasir.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Genteng Klasik Kencana',
      subtitle: 'Genteng Metal Ringan 1/10 Genteng Beton',
      image: '/assets/roofing-walling/genteng/genteng-klasik.png',
      badge: 'Classic Match',
      description:
        'Genteng metal tradisional dengan profil gelombang anggun dan bobot ekstra ringan.',
      specs: [
        { label: 'Lebar Efektif', value: '800 mm' },
        { label: 'Material', value: 'Zinium® AZ100' }
      ]
    },
    {
      name: 'Genteng Rocky Kencana',
      subtitle: 'Genteng Metal Taburan Pasir Batu Alam',
      image: '/assets/roofing-walling/genteng/genteng-rocky.png',
      badge: 'Rocky Match',
      description:
        'Genteng metal berpasir alami peredam bising hujan lebat dan penahan panas surya.',
      specs: [
        { label: 'Finishing', value: 'Natural Stone Granules' },
        { label: 'Lebar Efektif', value: '800 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Baut pengikat nok pada reng baja ringan dengan ring washer karet EPDM elastis anti bocor.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan bidang atap genteng metal sudah terpasang rapi dan rata pada garis bubungan puncak serta jurai luar.',
    'Posisikan Nok Genteng di atas puncak pertemuan genteng dengan sayap menutupi kedua sisi genteng secara simetris.',
    'Berikan overlapping sambungan antar-nok minimal 150 mm.',
    'Ikat nok ke rangka reng baja ringan menggunakan baut SDS Kencana ber-ring EPDM pada kedua sisi sayap secara teratur.',
    'Periksa kembali seluruh sambungan nok agar rapat, kokoh, dan rapi sepanjang garis puncak bubungan.'
  ]

  const productData = {
    title: 'Nok Genteng',
    category: 'Roofing & Walling',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Roof Accessory System',
    introHeading: 'Nok Genteng Metal Penutup Puncak Bubungan Rapi, Presisi & Kedap Air',
    introDescription:
      'Nok Genteng KENCANA® adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap dan jurai luar genteng metal. Didesain secara presisi mengikuti geometri atap genteng metal Kencana, nok ini melindungi bangunan dari tempias air hujan, debu, dan hewan kecil. Terbuat dari baja lapis Zinium® bersertifikasi SNI 4096:2007 yang tahan karat puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-genteng.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-genteng.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Genteng.glb',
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

