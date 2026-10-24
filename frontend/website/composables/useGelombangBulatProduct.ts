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

export const useGelombangBulatProduct = () => {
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
    { label: 'Lebar Efektif', value: '800 mm' },
    { label: 'Tinggi Gelombang', value: '18 mm' },
    { label: 'Ketebalan', value: '0.25 - 0.50 mm' },
    { label: 'Panjang', value: 'Sesuai pesanan, di atas 14 m bisa ROS' },
  ]

  // Parameter specifications (pure HTML table)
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
      label: 'Panjang Max',
      value: '14 Meter',
      sublabel: '*>14 M dapat menggunakan ROS'
    },
    {
      label: 'Sudut Kemiringan',
      value: '5° Maksimal 60°'
    },
    {
      label: 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    },
    {
      label: '',
      sublabel: '*Produk ini dapat dipesan dengan laminasi (alumunium foil) / dengan lapisan pasir',
      sublabelClass: 'mt-2 text-slate-600 text-xs font-normal'
    }
  ]

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems: RoofingShowcaseItem[] = [
    {
      id: 'showcase-1',
      title: 'Estetika Lengkung Timeless & Dinamis',
      image: '/assets/roofing-walling/atap/gelombang-bulat-card-tampungan-clean.png',
      imageAlt: 'Atap Gelombang Bulat Kencana'
    },
    {
      id: 'showcase-2',
      title: 'Sambungan Overlap Fleksibel & Kedap Air',
      image: '/assets/roofing-walling/atap/gelombang-bulat-card-sambungan-clean.png',
      imageAlt: 'Sistem Tumpangan Gelombang Bulat Kencana'
    },
    {
      id: 'showcase-3',
      title: 'Pembuangan Air Cepat Tanpa Endapan',
      image: '/assets/roofing-walling/atap/gelombang-bulat-card-dayaalir-clean.png',
      imageAlt: 'Pembuangan Air Gelombang Bulat Kencana'
    }
  ]

  // Features matching live site (Group-48096719-scaled.png)
  const features: RoofingFeatureItem[] = [
    {
      id: 'feat-1',
      title: 'Desain atap gelombang',
      description:
        'Memiliki design gelombang yang elegan dan terkesan halus',
      icon: '/assets/img/icon/water-waves 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: 'Sistem tumpangan',
      description:
        'Sistem tumpangan (overlapping yang saling mengunci sempurna dengan sudut tertutup',
      icon: '/assets/img/icon/Union-1.png'
    },
    {
      id: 'feat-3',
      title: 'Pemasangan mudah',
      description:
        'Pemasangan cepat, mudah dan efisien',
      icon: '/assets/img/icon/setting 1.png'
    },
    {
      id: 'feat-4',
      title: 'Tahan karat',
      description:
        'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: 'Menahan beban angin yang cukup kuat',
      description:
        'Teruji aman terhadap beban hisap angin badai dan kondisi cuaca ekstrem.',
      icon: '/assets/img/icon/wind-shield 1.png'
    }
  ]

  // Modular types list
  const typesList: RoofingTypeItem[] = [
    {
      name: 'Gelombang Bulat 800',
      code: 'GELOMBANG-BULAT-800',
      lebarEfektif: '800 mm',
      tinggiGelombang: '18 mm',
      aplikasi:
        'Bangunan peternakan modern, fasilitas pertanian, hunian tropis klasik, kanopi teras, dan cladding arsitektural.'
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
        'Baut SDS berderat tajam dengan washer karet sintetis EPDM elastis untuk mengikat puncak gelombang ke reng tanpa kebocoran.',
      specs: [
        { label: 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    }
  ]

  // Step-by-step installation instructions in pure HTML code
  const installationSteps: string[] = [
    'Terapkan overlap tumpangan minimal 1,5 hingga 2 gelombang samping untuk kemiringan atap di bawah 10 derajat.',
    'Gunakan sekrup SDS pada puncak gelombang dengan pelindung ring EPDM washer untuk mencegah rembesan air.',
    'Hindari menginjak langsung puncak gelombang bulat; gunakan papan pijakan tumpu kayu saat proses perakitan di atap.',
    'Pastikan kelurusan baris sekrup mengikuti garis benang panduan untuk menjaga estetika visual atap tetap rapi.'
  ]

  const productData = {
    title: 'Gelombang Bulat',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-gelombang-bulat.webp',
    introBadge: 'KENCANA Sinusoidal Curve Series',
    introHeading: 'Desain Gelombang Bulat Timeless dengan Kekuatan Ekstra & Pembuangan Air Efisien',
    introDescription:
      'Gelombang atap dengan bentuk bulat memiliki desain yang terkesan luwes dan tidak kaku seperti profil trapesium biasa, sangat ideal untuk desain bangunan yang mengutamakan nilai estetika. Desain kurva sinusoidal memiliki ketahanan lentur prima dan kemampuan penyaluran air hujan yang sangat efisien.',
    sideImage: '/assets/roofing-walling/atap/gelombang-bulat.png',
    technicalBannerBg: '/assets/roofing-walling/atap/gelombang-bulat-banner.jpg',
    technicalBannerText:
      'Design gelombang bulat memiliki tambahan kekuatan dan pembuangan air yang lebih efisien.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Gelombang-Bulat.png',
    model3dUrl: '/assets/roofing-walling/atap/Gelombang-Bulat.glb',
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
