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

export const useNokAtapStandartProduct = () => {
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
    { label: 'Lebar Profil', value: '350 mm' },
    { label: 'Tinggi Profil', value: '120 mm' },
    { label: 'Panjang Standar', value: '4 Meter' },
    { label: 'Bahan Material', value: 'Zinium® G300/G550' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Nok Standart (Segitiga) KENCANA®' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) SNI 4096:2007' },
    { label: 'Lapisan Pelindung', value: 'BjLAS AZ100 / AZ150 Tahan Karat Optimal' },
    { label: 'Finishing Permukaan', value: 'Color Coated Premium & Zinium® Natural Spangle' },
    { label: 'Lebar Profil', value: '350 mm' },
    { label: 'Tinggi Profil', value: '120 mm' },
    { label: 'Panjang Standar', value: '4 Meter' },
    { label: 'Pilihan Ketebalan', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' },
    { label: 'Bentuk Geometri', value: 'Segitiga Klasik Universal (Apex Ridge)' },
    { label: 'Aplikasi Atap', value: 'Atap KR-3, KR-5, KR-9, KR-10, Ecospan, Ecotrim, dan Spandek' },
    { label: 'Sertifikasi Mutu', value: 'SNI 4096:2007, BjLAS Resmi Kencana' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Universal Apex Protection',
      title: 'Profil Segitiga Universal Fleksibel Segala Sudut Atap',
      description:
        'Dengan bentang sayap 350 mm dan tinggi puncak 120 mm, Nok Standar KENCANA® dapat menyesuaikan berbagai sudut kemiringan atap (15° hingga 45°), memberikan penutupan bubungan yang kedap dan serbaguna.',
      image: '/assets/roofing-walling/aksesoris/spek-nok-standar.png',
      imageAlt: 'Diagram Spesifikasi Nok Standar Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Weather & Dust Barrier',
      title: 'Menutup Celah Puncak dari Air Tempias, Debu & Hama',
      description:
        'Melindungi loteng dan plafon bangunan dari rembesan air hujan lebat disertai angin, sekaligus mencegah serangga dan hewan kecil bersarang di puncak atap.',
      image: '/assets/roofing-walling/aksesoris/nok-standar-segitiga.png',
      imageAlt: 'Nok Standar Segitiga Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Pencegah Bocor Paling Andal',
      description:
        'Sayap nok yang lebar 350 mm menjamin air hujan tidak akan merembes melewati celah sambungan kedua lereng atap.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-2',
      title: 'Baja Berkualitas Zinium® SNI 4096',
      description:
        'Diproduksi dari baja lapis paduan aluminium-seng berdaya tahan karat puluhan tahun dengan standar jaminan mutu nasional.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-3',
      title: 'Panjang Efisien 4 Meter',
      description:
        'Panjang lembaran 4 meter mempercepat proses perakitan di lapangan serta meminimalkan jumlah sambungan tumpangan.',
      iconName: 'Layers'
    },
    {
      id: 'feat-4',
      title: 'Universal untuk Semua Atap Spandek',
      description:
        'Sangat fleksibel diaplikasikan pada atap industri Ecospan, Ecotrim, maupun atap gelombang perumahan KR-series.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-5',
      title: 'Pemasangan Mudah & Ringan',
      description:
        'Mudah dibentuk dan dipotong di lokasi kerja serta memiliki bobot ringan yang ramah bagi rangka atap baja ringan.',
      iconName: 'Feather'
    },
    {
      id: 'feat-6',
      title: 'Warna Selaras & Tahan Cuaca Tropis',
      description:
        'Tersedia dalam beragam warna color coated cat oven bermutu tinggi yang tahan pudar di bawah terik matahari tropis.',
      iconName: 'Droplets'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Nok Standar 4M (Tebal 0.25 – 0.35 mm)',
      code: 'NOK-STD-350-LGT',
      lebarEfektif: '350 mm',
      tinggiGelombang: '120 mm',
      aplikasi: 'Panjang 4 Meter — Ekonomis dan ideal untuk kanopi, garasi, dan atap rumah tinggal.'
    },
    {
      name: 'Nok Standar 4M Heavy Duty (0.40 – 0.50 mm)',
      code: 'NOK-STD-350-HVY',
      lebarEfektif: '350 mm',
      tinggiGelombang: '120 mm',
      aplikasi: 'Panjang 4 Meter — Ketebalan ekstra untuk pabrik industri, pergudangan, dan gedung bentang lebar.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Atap Ecospan Kencana',
      subtitle: 'Atap Gelombang Industri Populer',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Ideal Match',
      description:
        'Profil atap gelombang simetris 1000 mm yang umum dipadukan dengan Nok Standart.',
      specs: [
        { label: 'Lebar Efektif', value: '1000 mm' },
        { label: 'Material', value: 'Zinium® AZ100' }
      ]
    },
    {
      name: 'Atap KR-5 Kencana',
      subtitle: 'Atap 5 Gelombang Kokoh',
      image: '/assets/roofing-walling/atap/kr5.png',
      badge: 'Popular Choice',
      description:
        'Atap 5 gelombang dengan alur pengaman anti kebocoran tinggi.',
      specs: [
        { label: 'Lebar Efektif', value: '750 mm' },
        { label: 'Tinggi Gelombang', value: '25 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Sekrup pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan kedua lereng atap terpasang rapi dengan celah di puncak tidak melebihi 150 mm.',
    'Letakkan Nok Standart di atas garis puncak atap dengan bentang sayap 350 mm membagi dua lereng secara seimbang.',
    'Berikan jarak overlap sambungan antar-nok minimal 200 mm.',
    'Pasang sekrup SDS Kencana ber-ring karet EPDM pada puncak gelombang atap di kedua sayap nok.',
    'Pastikan seluruh sekrup terpasang rapat dan segel washer EPDM menempel rata tanpa merusak plat nok.'
  ]

  const productData = {
    title: 'Nok Atap Standart',
    category: 'Struktural Atap',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Roof Accessory System',
    introHeading: 'Nok Standar Segitiga Universal Penutup Puncak Atap Andal & Kedap Air',
    introDescription:
      'Nok Standar KENCANA® adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil. Memiliki bentang sayap lebar 350 mm dengan sudut segitiga universal, nok ini sangat fleksibel dipasang pada berbagai tingkat kemiringan atap spandek. Diproduksi dari baja lapis Zinium® bersertifikasi SNI 4096:2007 yang tahan korosi puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-standar-segitiga.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-standar.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Standart.glb',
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

