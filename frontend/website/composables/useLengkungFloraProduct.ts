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

export const useLengkungFloraProduct = () => {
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

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics: RoofingMetric[] = [
    { label: 'Lebar Efektif', value: '750 mm' },
    { label: 'Tinggi Profil', value: '20 mm' },
    { label: 'Tebal Standar', value: '0.25 – 0.35 mm' },
    { label: 'Bahan Material', value: 'Zinium G550' }
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Lengkung Flora KENCANA' },
    { label: 'Bahan Material', value: 'Baja Lapis Seng Aluminium Zinium SNI 4096:2007' },
    { label: 'Bentuk Profil', value: 'Motif Lengkung Flora' },
    { label: 'Lebar Efektif', value: '750 mm' },
    { label: 'Tinggi Profil', value: '20 mm' },
    { label: 'Ketebalan Lembaran', value: '0.25 mm – 0.35 mm (BMT / TCT)' },
    { label: 'Panjang Standar', value: '1 Meter (Dimensi: Sisi Horizontal 500 mm, Lengkung 300 mm 15 crimp, Vertikal 200 mm)' },
    { label: 'Kuat Tarik Baja', value: 'G550 (≥ 550 MPa, High Tensile)' },
    { label: 'Standar Mutu', value: 'SNI 4096:2007, SNI 8399:2017' }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Profil Artistik Flora',
      title: 'Tampilan Kanopi Lebih Elegan & Menawan',
      description:
        'Sentuhan motif bunga timbul yang khas memberikan nuansa arsitektural yang asri dan estetik untuk kanopi carport dan teras hunian modern.',
      image: '/assets/roofing-walling/atap/lengkung-flora.png',
      imageAlt: 'Atap Lengkung Flora Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Alur Pengaman',
      title: 'Perlindungan Anti Bocor & Tempias Hujan',
      description:
        'Sistem sambungan overlap yang dirancang rapat menjaga atap tetap aman dari kebocoran saat diterpa hujan angin kencang.',
      image: '/assets/roofing-walling/atap/spesifikasi-4-scaled.png',
      imageAlt: 'Gambar Teknis Profil Lengkung Flora Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Bentuk Profil Bunga Elegan',
      description:
        'Ornamen bentuk bunga yang timbul menjadikan atap kanopi hunian terasa lebih estetik, elegan, dan berbeda dari kanopi biasa.',
      iconName: 'Sparkles'
    },
    {
      id: 'feat-2',
      title: 'Sistem Sambungan Kedap Air',
      description:
        'Dilengkapi sistem overlapping presisi yang menghalangi air hujan merembes ke celah samping saat badai hujan lebat.',
      iconName: 'Droplets'
    },
    {
      id: 'feat-3',
      title: 'Cocok Kanopi Lengkung & Datar',
      description:
        'Dapat dipasang pada kanopi bertingkat, kanopi setengah lingkaran, maupun bidang atap teras kemiringan standar.',
      iconName: 'Layers'
    },
    {
      id: 'feat-4',
      title: 'Baja High-Tensile G550',
      description:
        'Bahan baku baja mutu tinggi bertegangan leleh 550 MPa standar SNI yang memiliki kekuatan struktural prima terhadap beban lentur.',
      iconName: 'ShieldCheck'
    },
    {
      id: 'feat-5',
      title: 'Praktis & Ringan Pemasangan',
      description:
        'Bobot lembaran yang ringan mempermudah pemasangan di ketinggian dan meringankan beban struktur rangka kanopi.',
      iconName: 'Coins'
    },
    {
      id: 'feat-6',
      title: 'Tahan Karat Zinium Tropis',
      description:
        'Paduan 55% Aluminium dan seng berstandar SNI memberikan proteksi terhadap karat akibat cuaca ekstrem panas dan hujan tropis.',
      iconName: 'Sun'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Lengkung Flora 750',
      code: 'FLORA-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '20 mm (Motif Bunga)',
      aplikasi:
        'Kanopi carport rumah tinggal, teras hunian tropis, gazebo taman, paviliun kafe, dan selasar bangunan komersial.'
    }
  ]

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS) Kencana',
      subtitle: 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description:
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada rangka kanopi tanpa rembesan air.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    },
    {
      name: 'Baut Waferhead SDS Kencana',
      subtitle: 'Baut Jahit Sisi Overlap',
      image: '/assets/roofing-walling/atap/ecoclip-baut-waferhead-clean.png',
      badge: 'Overlap Stitching',
      description:
        'Baut jahit pengunci sayap sambungan overlap agar saling mengait rapat tanpa celah renggang.',
      specs: [
        { label: 'Ukuran', value: '10-16 x 16 mm' },
        { label: 'Fungsi', value: 'Jahit Overlap Sambungan' }
      ]
    },
    {
      name: 'Nok C-Ridge Zinium',
      subtitle: 'Bubungan Atap Presisi',
      image: '/assets/roofing-walling/atap/nok-c-ridge-clean.png',
      badge: 'Weatherproof Ridge',
      description:
        'Penutup bubungan atap presisi berdaya tahan korosi tinggi menjamin kerapatan pertemuan bidang puncak atap.',
      specs: [
        { label: 'Material', value: 'Zinium AZ100 SNI' },
        { label: 'Panjang', value: 'Standar 2.000 mm / Custom' }
      ]
    },
    {
      name: 'Flashing Penutup Zinium',
      subtitle: 'Lisplang & Wall Flashing',
      image: '/assets/roofing-walling/atap/flashing-penutup-clean.png',
      badge: 'Proteksi Tampias',
      description:
        'Pelindung sudut tepi dan lisplang samping kanopi pencegah tempias air hujan dengan estetika seragam.',
      specs: [
        { label: 'Material', value: 'Baja Lapis Zinium' },
        { label: 'Finishing', value: 'Matching Profil Warna' }
      ]
    },
    {
      name: 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description:
        'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu kanopi serta meredam suara tetesan hujan.',
      specs: [
        { label: 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: 'Efisiensi', value: 'Meredam Suhu s/d 8°C' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan rangka kanopi atau teras telah terpasang lurus dan kokoh sesuai bidang rencana.',
    'Pasang lembaran Lengkung Flora pertama tegak lurus dengan garis tirisan kanopi.',
    'Kunci lembaran pada puncak rusuk menggunakan sekrup SDS Kencana ber-ring washer karet EPDM.',
    'Lanjutkan pemasangan lembaran berikutnya dengan memastikan sayap tumpangan saling mengait rapi.'
  ]

  const productData = {
    title: 'Lengkung Flora',
    category: 'Roofing & Walling',
    parentCategory: 'Produk',
    parentCategoryUrl: '/produk',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    introBadge: 'KENCANA Ornamental Flora Series',
    introHeading: 'Atap Kanopi dengan Bentuk Profil Bunga yang Menjadikan Fasad Lebih Elegan',
    introDescription:
      'Atap Lengkung Flora hadir sebagai solusi atap baja ringan dengan profil berbentuk motif bunga artistik yang menciptakan tampilan elegan, asri, dan modern. Sangat ideal untuk kanopi carport hunian dan paviliun bernilai estetika tinggi.',
    sideImage: '/assets/roofing-walling/atap/lengkung-flora.png',
    technicalBannerBg: '/assets/img/produk/hero-banner.webp',
    technicalBannerText:
      'Atap kanopi dengan bentuk profil bunga yang menjadikan atap kanopi lebih elegan dan modern.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spesifikasi-4-scaled.png',
    model3dUrl: '/assets/roofing-walling/atap/Flora.glb',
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

