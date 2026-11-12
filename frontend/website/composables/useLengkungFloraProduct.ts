import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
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
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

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

  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '750 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.35 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '1 m' },
    { label: isEn.value ? 'Standard Dimensions' : 'Dimensi Standar', value: '500 x 300 x 200 mm' }
  ])

  // Parameter specifications (clean typography matching mockup)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550',
      sublabel: isEn.value ? 'Minimum yield strength 5,500 kg/cm² (G550)' : 'Tegangan leleh minimum 5500 kg/cm2'
    },
    {
      label: isEn.value ? 'Material SNI' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Minimum – 60° Maximum' : '5° Maksimal 60°'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan pelindung',
      value: isEn.value ? 'Zinc – Aluminium (Zinium)' : 'Zinc – Aluminium'
    }
  ])

  // 3-Column Showcase Cards matching Excel & RoofingIntroSection
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Optimal Water Flow' : 'Aliran air optimal',
      image: '/assets/roofing-walling/atap/lengkung-flora-showcase-card1.webp',
      imageAlt: isEn.value ? 'Lengkung Flora Canopy Roofing Kencana' : 'Atap Lengkung Flora Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'More Dynamic Appearance' : 'Tampilan lebih dinamis',
      image: '/assets/roofing-walling/atap/lengkung-flora-showcase-card2.webp',
      imageAlt: isEn.value ? 'Lengkung Flora Overlap Seam Kencana' : 'Sambungan Overlap Lengkung Flora Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Iconic Flora Detail' : 'Detail flora yang ikonik',
      image: '/assets/roofing-walling/atap/lengkung-flora-showcase-card3.webp',
      imageAlt: isEn.value ? 'Lengkung Flora Water Flow Kencana' : 'Daya Alir Lengkung Flora Kencana',
      fit: 'cover'
    }
  ])

  // Features converted into pure HTML cards with Lucide icons
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Superior Durability' : 'Ketahanan Super',
      description: isEn.value
        ? 'Crafted from premium lightweight steel with anti-corrosion coating to withstand heat, rain, and high humidity.'
        : 'Terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.',
      icon: '/assets/img/icon/courage 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Safety Capillary Groove System' : 'Sistem Tali Air Pengaman',
      description: isEn.value
        ? 'Innovative design preventing leaks and ensuring water does not penetrate roof joints'
        : 'Desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap',
      icon: '/assets/img/icon/stack 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Diverse Color Options' : 'Pilihan Warna Beragam',
      description: isEn.value
        ? 'Available in various elegant colors tailored to match your building architectural aesthetic'
        : 'Hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan Anda',
      icon: '/assets/img/icon/art 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Rust Resistant' : 'Tahan karat',
      description: isEn.value
        ? 'Manufactured with high-grade premium materials that resist rust'
        : 'Memakai bahan yang berkualitas yang tidak mudah berkarat',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Custom Curved Angles to Order' : 'Bisa dilengkung dengan sudut sesuai pesanan',
      description: isEn.value
        ? 'Precision bending radius and angle flexibility matching project architectural needs'
        : 'Fleksibilitas radius dan sudut lengkungan presisi sesuai kebutuhan arsitektural proyek',
      icon: '/assets/img/icon/corner 1.png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Atap Lengkung Flora 750',
      code: 'FLORA-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: isEn.value ? '20 mm (Floral Motif)' : '20 mm (Motif Bunga)',
      aplikasi: isEn.value
        ? 'Residential carport canopies, tropical home terraces, garden gazebos, cafe pavilions, and commercial walkways.'
        : 'Kanopi carport rumah tinggal, teras hunian tropis, gazebo taman, paviliun kafe, dan selasar bangunan komersial.'
    }
  ])

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Fastener Screw with EPDM Washer Ring' : 'Baut Pengikat Ber-Ring EPDM',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Anti-Corrosion',
      description: isEn.value
        ? 'Sharp-threaded SDS screw with EPDM washer for secure fastening to canopy framing without water seepage.'
        : 'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada rangka kanopi tanpa rembesan air.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure canopy or terrace framing is installed straight and structurally sound according to plan specifications.',
    'Install the first Lengkung Flora sheet perpendicular to the canopy gutter eave line.',
    'Fasten the sheet on wave crests using SDS screws fitted with EPDM synthetic rubber washers.',
    'Proceed with subsequent sheets ensuring side overlap ribs engage neatly and firmly.'
  ] : [
    'Pastikan rangka kanopi atau teras telah terpasang lurus dan kokoh sesuai bidang rencana.',
    'Pasang lembaran Atap Lengkung Flora pertama tegak lurus dengan garis tirisan kanopi.',
    'Kunci lembaran pada puncak rusuk menggunakan sekrup SDS ber-ring washer karet EPDM.',
    'Lanjutkan pemasangan lembaran berikutnya dengan memastikan sayap tumpangan saling mengait rapi.'
  ])

  const productData = computed(() => ({
    title: 'Atap Lengkung Flora',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-lengkung-flora.webp',
    introBadge: 'KENCANA Ornamental Flora Series',
    introHeading: isEn.value
      ? 'Canopy Roofing with Floral Profile Shapes Enhancing Facade Elegance'
      : 'Atap Kanopi dengan Bentuk Profil Bunga yang Menjadikan Fasad Lebih Elegan',
    introDescription: isEn.value
      ? 'Combining protective function and architectural aesthetics through curved lightweight steel roofing. The distinctive petal shape gives an elegant visual character that enriches building architectural design.'
      : 'Menggabungkan fungsi perlindungan dan nilai estetika melalui atap baja ringan berbentuk lengkung. Desain kelopak yang khas memberikan karakter visual yang elegan sekaligus memperkaya tampilan arsitektur bangunan.',
    sideImage: '/assets/roofing-walling/atap/lengkung-flora.png',
    technicalBannerBg: '/assets/roofing-walling/atap/atap-lengkung-flora-banner.webp',
    technicalBannerText: isEn.value
      ? 'Canopy roof featuring floral profile motifs that create a more modern and elegant canopy aesthetic.'
      : 'Atap kanopi dengan bentuk profil bunga yang menjadikan atap kanopi lebih elegan dan modern.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-atap-lengkung-flora.png',
    model3dUrl: '/assets/roofing-walling/atap/Flora.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/N5GcDnf1gok'
  }))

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
