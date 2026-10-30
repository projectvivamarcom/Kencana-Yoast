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

export const useAtapLengkungProduct = () => {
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

  // Parameter specifications (clean typography matching mockup)
  const specDetails: RoofingSpecDetail[] = [
    {
      label: 'Material',
      value: 'Zinium® G550',
      sublabel: 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: 'SNI Material',
      value: '4096:2017'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ]

  // 2-Column Showcase Cards in Pure HTML Code (Empty when using showcaseImage matching live website)
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Desain lebih fleksibel',
      image: '/assets/roofing-walling/atap/atap-lengkung-showcase-card1.png',
      imageAlt: 'Desain lebih fleksibel Atap Lengkung Kencana'
    },
    {
      id: 'showcase-2',
      title: 'Perlindungan dari tampias hujan',
      image: '/assets/roofing-walling/atap/atap-lengkung-showcase-card2.png',
      imageAlt: 'Perlindungan dari tampias hujan Atap Lengkung Kencana'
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
      name: 'Atap Lengkung 750',
      code: 'LENGKUNG-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      technicalImage: '/assets/roofing-walling/atap/ecospan-750-tech.png',
      route: '/detail-produk-roofing-wailing-atap-atap-lengkung',
      aplikasi:
        'Kanopi lengkung ruko, teras hunian modern, shelter halte bus, dan walkway gedung perkantoran.'
    },
    {
      name: 'Atap Lengkung 1000',
      code: 'LENGKUNG-1000',
      lebarEfektif: '1.000 mm (1 Meter)',
      tinggiGelombang: '25 mm',
      technicalImage: '/assets/roofing-walling/atap/ecospan-1000-tech.png',
      route: '/detail-produk-roofing-wailing-atap-atap-lengkung',
      aplikasi:
        'Kubah gedung serbaguna, hanggar bandara, fasilitas olahraga, dan struktur atap busur bentang lebar.'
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
        'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada rangka lengkung tanpa rembesan air.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Pastikan kelengkungan rangka busur gording telah sesuai dengan radius pesanan lembaran atap lengkung.',
    'Posisikan lembaran pertama mengikuti busur lengkung dari bawah ke puncak kubah.',
    'Kunci sambungan rusuk overlap samping dengan sekrup SDS Kencana pada setiap tumpuan gording melingkar.',
    'Pasang baut jahit waferhead pada sayap overlap untuk menjaga kerapatan busur di antara bentang tumpuan.'
  ]

  const productData = {
    title: 'Atap Lengkung',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-2',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-atap-lengkung.webp',
    introBadge: 'KENCANA Crimp Curve Series',
    introHeading: 'Model Atap Lengkung Presisi dengan Alur Pengaman Anti Bocor Teruji',
    introDescription:
      'Atap Lengkung baja ringan yang dapat dilengkungkan mengikuti bentuk atap atau kanopi, serta dilengkapi alur pengaman untuk membantu mengurangi risiko kebocoran.',
    sideImage: '/assets/roofing-walling/atap/atap-lengkung.png',
    showcaseImage: '/assets/roofing-walling/atap/detil-produk-atap-lengkung.webp',
    technicalBannerBg: '/assets/roofing-walling/atap/atap-lengkung-banner.webp',
    technicalBannerText:
      'Memiliki alur pengaman sehingga aman dari kebocoran saat dipasang walaupun produk sudah dilengkung.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-atap-lengkung.png',
    model3dUrl: '/assets/roofing-walling/atap/atap-lengkung.png',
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

