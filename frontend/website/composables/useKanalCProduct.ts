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

export const useKanalCProduct = () => {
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
    { id: 'Fitur&Keunggulan', label: 'Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' }
  ]

  const colorSwatches: ColorSwatchItem[] = []

  // Showcase items (replacing anatomy image with text - 3 HTML cards)
  // Showcase items matching Excel (3 HTML cards)
  const showcaseItems = [
    {
      id: 'showcase-1',
      title: 'Profil C presisi',
      image: '/assets/struktural/showcase-kanal-c-kokoh.webp',
      imageAlt: 'Struktur lebih kokoh Kanal C KENCANA'
    },
    {
      id: 'showcase-2',
      title: 'Lapisan pelindung optimal',
      image: '/assets/struktural/showcase-kanal-c-az100.webp',
      imageAlt: 'Berlapis Aluminium-Zinc (AZ) 100'
    },
    {
      id: 'showcase-3',
      title: 'Struktur rangka kokoh',
      image: '/assets/struktural/showcase-kanal-c-tahan-karat.webp',
      imageAlt: 'Tahan karat'
    }
  ]

  // Top 4-Column Dimension Metrics Bar matching Image 1
  const dimensionMetrics = [
    { label: 'Panjang', value: '6 Meter' },
    { label: 'Ketebalan', value: '(0.45 – 1.00) mm' },
    { label: 'SNI Bahan', value: '4096:2019' },
    { label: 'SNI Profil', value: 'SNI 8399:2017' },
  ]

  // Key core specs matching Image 1
  const coreSpecs = [
    { label: 'Panjang', value: '6 Meter' },
    { label: 'Ketebalan', value: '(0.45 – 1.00) mm' },
    { label: 'SNI Bahan', value: '4096:2019' },
    { label: 'SNI Profil', value: 'SNI 8399:2017' },
  ]

  // Key metrics for components requiring RoofingMetric[] - dimension bar
  const keyMetrics: RoofingMetric[] = [
    { label: 'Panjang', value: '6 Meter' },
    { label: 'Ketebalan', value: '(0.45 – 1.00) mm' },
    { label: 'SNI Bahan', value: '4096:2019' },
    { label: 'SNI Profil', value: 'SNI 8399:2017' },
  ]

  // Parameter specifications (right side beside 3D viewer) matching Image 1
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G550',
      sublabel: 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: 'SNI Bahan',
      value: '4096:2019',
      sublabel: 'Bahan yang sudah teruji kualitasnya'
    },
    {
      label: 'SNI Profil',
      value: 'SNI 8399:2017',
      sublabel: 'Menjamin bahan material yang digunakan minimum AZ/AS100 dan ketebalan produk terjamin'
    },
    {
      label: 'Panjang',
      value: '6 Meter'
    },
    {
      label: 'Ketebalan',
      value: '(0.45 – 1.00) mm'
    },
    {
      label: 'Tipe Profil',
      value: 'Kanal C75 | Kanal C75 Klasik | Kanal C80'
    },
    {
      label: 'Lapisan Pelindung',
      value: 'Zinc – Aluminium'
    }
  ]

  // The 4 Keunggulan from Image 2
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Material Baja Lapis Zinc–Aluminium',
      description: '',
      iconName: 'layer 1.png'
    },
    {
      id: 'feat-2',
      title: 'Tahan Karat & Rayap',
      description: '',
      iconName: 'shield (6) 1.png'
    },
    {
      id: 'feat-3',
      title: 'Lebih Hemat daripada Kayu',
      description: 'Hemat biaya jangka panjang karena minim perawatan.',
      iconName: 'money-2 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: 'Free Jasa Konsultasi & Estimasi Perhitungan Struktur Rangka Atap',
      description: '',
      iconName: 'software 1.png'
    }
  ]

  // Types list matching Image 1 dimensional specifications
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Kanal C75 (0.45 – 1.00 mm)',
      code: 'TRUSS-C75',
      lebarEfektif: '75 mm (Lebar Badan / Web)',
      tinggiGelombang: '24 / 26 mm (Sayap Flens)',
      aplikasi: 'Panjang 6 Meter — Pilihan ideal untuk rangka kuda-kuda utama rumah tinggal, ruko, perumahan, dan gedung berbentang standar.'
    },
    {
      name: 'Kanal C75 Klasik (0.45 – 1.00 mm)',
      code: 'TRUSS-C75-KLS',
      lebarEfektif: '75 mm (Lebar Badan / Web)',
      tinggiGelombang: '33 / 35 mm (Sayap Flens)',
      aplikasi: 'Panjang 6 Meter — Flens sayap ekstra lebar memberikan ruang pemasangan sekrup SDS yang lebih leluasa dan cengkeraman mantap.'
    },
    {
      name: 'Kanal C80 (0.45 – 1.00 mm)',
      code: 'TRUSS-C80',
      lebarEfektif: '80 mm (Lebar Badan / Web)',
      tinggiGelombang: '28 / 30 mm (Sayap Flens)',
      aplikasi: 'Panjang 6 Meter — Profil ekstra kokoh untuk struktur rangka kuda-kuda bentang lebar, gedung olahraga, dan tumpuan genteng berat (keramik/beton).'
    }
  ]

  // Compatible accessories matching user request & original catalog
  const accessories: RoofingAccessoryItem[] = [
    {
      name: 'Self Drilling Screw (SDS)',
      titleColor: 'text-[#C90000]',
      image: '/assets/struktural/acc-drilling-screw.png',
      badge: 'Fastener Resmi',
      description:
        'Self Drilling Screw (SDS),juga disebut sekrup TEK, mirip dengan sekrup lembaran logam, tetapi dengan ujung ‘model mata bor’ yang mengebor sendiri lubang pilotnya.',
      specs: [
        { label: 'Ukuran', value: '8 x 13 | 12 x 20\n12 x 45 | 12 x 50' }
      ]
    }
  ]

  // Installation steps
  const installationSteps: string[] = [
    'Pastikan balok tumpuan ring balk beton telah rata (waterpass) dan mencapai kuat tekan optimal sebelum perakitan rangka dimulai.',
    'Rakit profil Kanal C sesuai gambar rencana kerja truss engineering menggunakan sekrup Drilling Screw (SDS) ukuran standar yang tepat.',
    'Dirikan rangka kuda-kuda dan pasang pengaku sementara (bracing) sebelum memasang ikatan angin (wind bracing) permanen.',
    'Kencangkan kaki kuda-kuda ke balok cincin beton menggunakan bracket plat L dan dynabolt berkualitas berstandar konstruksi.',
    'Pasang reng asimetris secara tegak lurus melintang di atas kasau Kanal C dengan modul jarak reng sesuai tipe penutup atap yang digunakan.'
  ]

  // Core Product Data strictly reflecting original page assets
  const productData = {
    title: 'Kanal C',
    category: 'Kanal C',
    parentCategory: 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: 'Rangka Baja Ringan',
    subCategoryUrl: '/produk-struktural-rangkaatap',
    heroBgImage: '/assets/img/herokanalc.jpeg',
    horizontalProductImage: '/assets/struktural/prod-kanal-c-clean.png',
    introBadge: 'KENCANA Structural Series — SNI 4096:2019 & SNI 8399:2017',
    introHeading: 'Kanal C (Truss) KENCANA',
    introDescription:
      'Dirancang sebagai komponen utama rangka baja ringan dengan ketebalan pasti dan kualitas terukur untuk memberikan struktur yang kuat dan stabil. Cocok digunakan pada rangka atap dan kuda-kuda baja ringan yang membutuhkan presisi, ketahanan, dan performa jangka panjang.',
    sideImage: '/assets/struktural/prod-kanal-c-clean.png',
    technicalBannerBg: '/assets/struktural/hero-kanal-c-render.webp',
    technicalBannerText:
      'Profil memiliki rusuk pengaku, sehingga kekuatan produk lebih kuat dan kokoh',
    technicalDrawingImage: '/assets/struktural/spek-kanal-c-teknis.png',
    model3dUrl: '/assets/struktural/Kanal-C.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    showcaseItems,
    dimensionMetrics,
    coreSpecs,
    keyMetrics,
    specDetails,
    features,
    typesList,
    accessories,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    openTechnicalDrawing,
    closeTechnicalDrawing,
    selectColor
  }
}
