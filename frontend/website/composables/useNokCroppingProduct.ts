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

export const useNokCroppingProduct = () => {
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
    { label: 'Lebar Profil', value: '385 mm' },
    { label: 'Tinggi Profil', value: '105 mm' },
    { label: 'Panjang Standar', value: '6 m (Bisa Custom)' },
    { label: 'Bahan Material', value: 'Zinium® G300/G550' }
  ]

  // Parameter specifications table
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Nok Cropping KENCANA®' },
    { label: 'Bahan Baku', value: 'Baja Lapis Zinium® (55% Al, 43.5% Zn, 1.5% Si) SNI 4096:2007' },
    { label: 'Lapisan Pelindung', value: 'BjLAS AZ100 / AZ150 (Tahan Korosi Prima)' },
    { label: 'Finishing Permukaan', value: 'Color Coated Premium / Zinium® Regular Spangle' },
    { label: 'Lebar Profil', value: '385 mm' },
    { label: 'Tinggi Profil', value: '105 mm' },
    { label: 'Panjang Standar', value: '6 Meter (Tersedia opsi panjang custom)' },
    { label: 'Pilihan Ketebalan', value: '0.25 | 0.30 | 0.35 | 0.40 | 0.45 | 0.50 mm' },
    { label: 'Fungsi Utama', value: 'Penutup celah bubungan puncak atap berprofil gelombang cropping' },
    { label: 'Kompatibilitas Atap', value: 'Atap Ecospan, KR-3, KR-5, Trimlock, dan Atap Galvalum Kencana' },
    { label: 'Sertifikasi Mutu', value: 'SNI 4096:2007, Standar Kualitas Kencana Resmi' }
  ]

  // Showcase Cards
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Precision Cropping Fit',
      title: 'Profil Lekukan Cropping Pas Menutup Puncak Atap Gelombang',
      description:
        'Didesain presisi dengan lekukan cropping yang mengikuti kontur puncak lembaran atap, menutup sempurna ruang celah dari terpaan angin badai dan tempias air hujan deras.',
      image: '/assets/roofing-walling/aksesoris/spek-nok-cropping.png',
      imageAlt: 'Spesifikasi Diagram Nok Cropping Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Heavy Duty Protection',
      title: 'Baja Lapis Zinium® AZ100 Tahan Karat & Bebas Korosi',
      description:
        'Terbuat dari material baja paduan seng-aluminium Zinium® berkualitas tinggi yang tahan terhadap paparan cuaca tropis ekstrem, panas matahari, dan asam air hujan.',
      image: '/assets/roofing-walling/aksesoris/nok-cropping.png',
      imageAlt: 'Nok Cropping Kencana'
    }
  ]

  // Features list
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Pencegah Bocor di Puncak Bubungan',
      description:
        'Menutup celah pertemuan kedua bidang atap di titik puncak secara rapat, mencegah masuknya air hujan, rembesan embun, dan debu.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-2',
      title: 'Desain Profil Cropping Presisi',
      description:
        'Lekukan cropping dipotong dan dibentuk dengan mesin roll-forming canggih sehingga rapi dan pas terpasang pada profil atap Kencana.',
      iconName: 'Layers'
    },
    {
      id: 'feat-3',
      title: 'Material Zinium® SNI 4096:2007',
      description:
        'Standar resmi SNI dengan lapisan pelindung paduan aluminium-seng AZ100 memberikan ketahanan karat puluhan tahun.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-4',
      title: 'Panjang Efisien Hingga 6 Meter',
      description:
        'Dengan panjang standar 6 meter, kebutuhan sambungan (overlapping) berkurang drastis sehingga memperkecil risiko kebocoran sambungan.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-5',
      title: 'Tahan Terpaan Angin Kencang',
      description:
        'Kekakuan profil dan pengikatan sekrup berkaret EPDM memastikan bubungan nok kokoh menempel pada rangka dan tidak mudah terlepas saat badai.',
      iconName: 'ShieldAlert'
    },
    {
      id: 'feat-6',
      title: 'Pilihan Warna Selaras dengan Atap',
      description:
        'Tersedia dalam spektrum warna Zinium® Color Coated yang serasi dengan warna lembaran atap bangunan Anda.',
      iconName: 'Sparkles'
    }
  ]

  // Types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Nok Cropping Standar 6M',
      code: 'NOK-CRP-385-6M',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: 'Panjang 6 meter — Ukuran standar ideal untuk pabrik, gudang, dan bangunan industri bentang luas.'
    },
    {
      name: 'Nok Cropping Custom Length',
      code: 'NOK-CRP-385-CST',
      lebarEfektif: '385 mm',
      tinggiGelombang: '105 mm',
      aplikasi: 'Panjang sesuai kebutuhan proyek — Meminimalkan sisa potongan pada bangunan ruko, kanopi, dan hunian.'
    }
  ]

  // Compatible accessories
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description:
        'Sekrup pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas dan anti bocor.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    },
    {
      name: 'Flashing Penutup Kencana',
      subtitle: 'Plat Penutup Sudut & Dinding Samping',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Corner Seal',
      description:
        'Komponen pelindung sisi pinggir dan perbatasan antara dinding dengan ujung nok cropping.',
      specs: [
        { label: 'Material', value: 'Zinium® AZ100 SNI' },
        { label: 'Panjang', value: 'Custom Sesuai Kebutuhan' }
      ]
    },
    {
      name: 'Atap Ecospan Kencana',
      subtitle: 'Atap Gelombang Industri Populer',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Matching Roof',
      description:
        'Profil atap gelombang simetris lebar 1000 mm yang sangat cocok dipadukan dengan Nok Cropping.',
      specs: [
        { label: 'Lebar Efektif', value: '1000 mm' },
        { label: 'Tinggi Gelombang', value: '25 mm' }
      ]
    }
  ]

  // Step-by-step installation instructions
  const installationSteps: string[] = [
    'Pastikan seluruh lembaran atap terpasang rapi dan rata pada garis puncak bubungan rangka baja ringan.',
    'Posisikan Nok Cropping di atas puncak atap dengan lekukan sayap nok menutupi gelombang puncak lembaran atap secara presisi.',
    'Berikan jarak overlap sambungan antar-nok minimal 200 mm untuk mencegah penetrasi air hujan angin.',
    'Ikat nok pada puncak gelombang atap menggunakan baut SDS Kencana ber-ring karet EPDM tanpa mengencangkan berlebih agar karet tidak retak.',
    'Gunakan sealing tape atau silicone sealant pada titik pertemuan overlap bila diperlukan untuk perlindungan ekstra di area berangin kencang.'
  ]

  const productData = {
    title: 'Nok Cropping',
    category: 'Roofing & Walling',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA® Roof Accessory System',
    introHeading: 'Nok Cropping Penutup Puncak Atap Presisi Anti Bocor Berstandar SNI',
    introDescription:
      'Nok Cropping KENCANA® adalah aksesori utama pada sistem penutup atap yang berfungsi menutup celah di puncak bubungan atap. Dibuat dengan profil lekukan cropping yang pas untuk lembaran atap bergelombang, nok ini melindungi bangunan secara maksimal dari tempias air hujan, debu jalanan, serta gangguan hewan kecil. Diproduksi dari baja lapis Zinium® bersertifikasi SNI 4096:2007 yang tahan korosi puluhan tahun.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-cropping.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Menutup celah di puncak atap secara presisi, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-cropping.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Cropping.glb',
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

