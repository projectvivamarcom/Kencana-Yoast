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
    { label: 'Ketebalan', value: '0.25 - 0.35 mm' },
    { label: 'Panjang', value: '1 m' },
    { label: 'Dimensi Standar', value: '500 x 300 x 200 mm' },
  ]

  // Parameter specifications (pure HTML table)
  const specDetails: RoofingSpecDetail[] = [
    { label: 'Nama Produk', value: 'Lengkung Flora' },
    { label: 'Lebar', value: '750 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.35 mm' },
    { label: 'Panjang', value: '1 m' },
    { label: 'Sisi Horizontal', value: '500 mm' },
    { label: 'Sisi Lengkung', value: '300 mm (15 crimp)' },
    { label: 'Sisi Vertikal', value: '200 mm' },
  ]

  // 3-Column Showcase Cards matching Excel & RoofingIntroSection
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      badge: 'Lengkung Elegan',
      title: 'Arsitektur Lengkung Elegan & Presisi',
      description:
        'Desain profil lengkung dinamis memberikan nilai estetika tinggi pada kanopi, carport, dan fasad kubah modern.',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-tampungan-clean.png',
      imageAlt: 'Atap Lengkung Flora Kencana'
    },
    {
      id: 'showcase-2',
      badge: 'Overlap Presisi',
      title: 'Sambungan Overlap Rapat & Kedap Air',
      description:
        'Pertautan gelombang tetap rapat sempurna dan kedap air meskipun atap berada pada kontur lengkung.',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-sambungan-clean.png',
      imageAlt: 'Sambungan Overlap Lengkung Flora Kencana'
    },
    {
      id: 'showcase-3',
      badge: 'Daya Alir',
      title: 'Daya Alir Optimal Bebas Genangan',
      description:
        'Gravitasi kontur kurva mempercepat pembuangan air hujan langsung ke talang tanpa hambatan.',
      image: '/assets/roofing-walling/atap/lengkung-flora-card-dayaalir-clean.png',
      imageAlt: 'Daya Alir Lengkung Flora Kencana'
    }
  ]

  // Features converted into pure HTML cards with Lucide icons
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Ketahanan Super',
      description:
        'Terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Sistem Tali Air Pengaman',
      description:
        'Desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap',
      iconName: 'stack 1.png'
    },
    {
      id: 'feat-3',
      title: 'Pilihan Warna Beragam',
      description:
        'Hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan Anda',
      iconName: 'art 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tahan karat',
      description:
        'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      iconName: 'benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: 'Bisa dilengkung dengan sudut sesuai pesanan',
      description:
        'Fleksibilitas radius dan sudut lengkungan presisi sesuai kebutuhan arsitektural proyek',
      iconName: 'corner 1.png'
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
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-lengkung-flora.webp',
    introBadge: 'KENCANA Ornamental Flora Series',
    introHeading: 'Atap Kanopi dengan Bentuk Profil Bunga yang Menjadikan Fasad Lebih Elegan',
    introDescription:
      'Menggabungkan fungsi perlindungan dan nilai estetika melalui atap baja ringan berbentuk lengkung. Desain kelopak yang khas memberikan karakter visual yang elegan sekaligus memperkaya tampilan arsitektur bangunan.',
    sideImage: '/assets/roofing-walling/atap/lengkung-flora.png',
    technicalBannerBg: '/assets/roofing-walling/atap/atap-lengkung-flora-banner.webp',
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

