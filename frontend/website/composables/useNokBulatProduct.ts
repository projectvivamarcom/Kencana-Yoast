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

export const useNokBulatProduct = () => {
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
    { label: 'Lebar Profil', value: '210 mm' },
    { label: 'Tinggi Profil', value: '90 mm' },
    { label: 'Panjang Standar', value: '0.90 Meter' },
    { label: 'Bahan Material', value: 'Zinium® G300/G550' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Nok Bulat KENCANA® (Round Ridge)' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) SNI 4096:2007' },
    { label: 'Lapisan Pelindung', value: 'BjLAS AZ100 Resmi Kencana' },
    { label: 'Finishing Permukaan', value: 'Color Coated Glossy & Varian Taburan Pasir (Rocky)' },
    { label: 'Lebar Profil', value: '210 mm' },
    { label: 'Tinggi Lengkung', value: '90 mm' },
    { label: 'Panjang Efektif', value: '0.90 Meter (90 cm)' },
    { label: 'Pilihan Ketebalan', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' },
    { label: 'Bentuk Geometri', value: 'Setengah Lingkaran Aerodinamis (Half Round)' },
    { label: 'Aplikasi Atap', value: 'Atap Genteng Metal, Atap Spandek, dan Atap Hunian Mewah' },
    { label: 'Sertifikasi Mutu', value: 'SNI 4096:2007 & SNI 8399:2017' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Aerodynamic Half Round',
      title: 'Desain Melengkung Aerodinamis Memecah Angin Kencang',
      description:
        'Bentuk setengah lingkaran yang halus tidak hanya menambah keindahan atap tetapi juga meminimalkan hambatan angin badai, menjadikannya pilihan sangat aman bagi wilayah pesisir dan dataran tinggi.',
      image: '/assets/roofing-walling/aksesoris/spek-nok-bulat.png',
      imageAlt: 'Diagram Spesifikasi Nok Bulat Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Leakproof Protection',
      title: 'Sambungan Overlap Rapat Anti Bocor & Anti Tempias',
      description:
        'Sistem tumpangan presisi antar-lembaran nok bulat memastikan tidak ada celah air merembes masuk ke bagian loteng atau plafon bangunan.',
      image: '/assets/roofing-walling/aksesoris/nok-bulat.png',
      imageAlt: 'Nok Bulat Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Estetika Setengah Lingkaran Elegan',
      description:
        'Memberikan aksen lengkung yang anggun dan mewah pada garis bubungan atap, cocok untuk gaya rumah mediterania maupun tropis modern.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-2',
      title: 'Tahan Terpaan Angin Aerodinamis',
      description:
        'Kontur lengkung menyalurkan hembusan angin badai secara merata ke samping tanpa menumpuk tekanan angkat pada paku sekrup.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-3',
      title: 'Baja Lapis Zinium® SNI 4096:2007',
      description:
        'Ketahanan korosi superior dari paduan aluminium-seng AZ100 yang teruji tahan karat dalam berbagai cuaca ekstrem.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-4',
      title: 'Menutup Celah Puncak Sempurna',
      description:
        'Melindungi loteng dari penetrasi tempias air hujan, debu, dan masuknya binatang liar seperti burung dan tikus.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-5',
      title: 'Bobot Ringan & Aman Terhadap Gempa',
      description:
        'Hanya sebagian kecil dari berat nok tanah liat atau beton, sangat aman menopang di atas struktur rangka baja ringan.',
      iconName: 'Feather'
    },
    {
      id: 'feat-6',
      title: 'Pemasangan Praktis Modul 0.90 M',
      description:
        'Panjang 90 cm fleksibel dipasang pada garis bubungan atap lurus maupun jurai luar yang bersudut rumit.',
      iconName: 'Layers'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Nok Bulat Color Coated (0.90M)',
      code: 'NOK-BLT-CLR-90',
      lebarEfektif: '210 mm',
      tinggiGelombang: '90 mm',
      aplikasi: 'Panjang 0.90 Meter — Finishing cat mengkilap pilihan warna Zinium® untuk atap modern dan hunian asri.'
    },
    {
      name: 'Nok Bulat Berpasir / Rocky (0.90M)',
      code: 'NOK-BLT-RCK-90',
      lebarEfektif: '210 mm',
      tinggiGelombang: '90 mm',
      aplikasi: 'Panjang 0.90 Meter — Finishing taburan pasir batu alam alami, serasi untuk atap Genteng Rocky dan peredam bising.'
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
        'Genteng metal klasik yang sangat serasi dipadukan dengan Nok Bulat melengkung.',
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
        'Genteng metal berpasir alami yang cocok menggunakan Nok Bulat varian Rocky.',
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
        'Baut pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan pertemuan puncak bidang atap atau genteng metal terpasang lurus dan rapat.',
    'Posisikan Nok Bulat tepat di garis puncak dengan lengkungan berada simetris di tengah pertemuan atap.',
    'Berikan jarak overlap sambungan antar-nok minimal 100 mm searah dengan arah mata angin dominan.',
    'Pasang sekrup SDS Kencana ber-ring EPDM pada kedua sisi sayap nok secara teratur dan tidak terlalu kencang.',
    'Periksa kembali seluruh garis nok untuk memastikan kerapian visual dan sambungan yang kedap air.'
  ]

  const productData = {
    title: 'Nok Bulat',
    category: 'Roofing & Walling',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Roof Accessory System',
    introHeading: 'Nok Bulat Bubungan Puncak Setengah Lingkaran Aerodinamis & Elegan',
    introDescription:
      'Nok Bulat KENCANA® adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap dan jurai luar bangunan. Menghadirkan profil lengkung setengah lingkaran yang elegan dan aerodinamis, nok ini memecah terpaan angin badai serta melindungi bangunan dari debu, air hujan, dan hewan kecil. Diproduksi dari baja lapis Zinium® bersertifikasi SNI 4096:2007 yang tahan karat puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-bulat.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-bulat.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Bulat.glb',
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

