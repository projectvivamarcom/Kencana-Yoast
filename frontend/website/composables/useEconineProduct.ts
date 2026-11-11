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

export const useEconineProduct = () => {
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
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '765 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '15 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.70 mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' }
  ])

  // Parameter specifications (pure HTML table)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material' : 'Bahan',
      value: 'Zinium, Zincalume, Colorbond, Kirana, & Perisai'
    },
    {
      label: isEn.value ? 'Material SNI' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Minimum – 60° Maximum' : 'Minimal 5° Maksimal 60°'
    },
    {
      label: isEn.value ? 'Protective Coating' : 'Lapisan pelindung',
      value: isEn.value ? 'Zinc – Aluminium (Zinium)' : 'Zinc – Aluminium'
    }
  ])

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Efficient Roof Drainage Area' : 'Tampungan area atap efisien',
      image: '/assets/roofing-walling/atap/econine-showcase-card1.webp',
      imageAlt: isEn.value ? 'Econine 9-Rib Close Pitch Roofing Kencana' : 'Atap 9 Gelombang Rapat Econine Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Watertight Leak-Proof Seam' : 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/econine-showcase-card2.webp',
      imageAlt: isEn.value ? 'Econine Watertight Overlap Seam Kencana' : 'Sambungan Overlap Rapat Econine Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Optimal Flow Rate' : 'Daya alir optimal',
      image: '/assets/roofing-walling/atap/econine-showcase-card3.webp',
      imageAlt: isEn.value ? 'Optimal Flow Rate Econine Kencana' : 'Daya Alir Optimal Econine Kencana',
      fit: 'cover'
    }
  ])

  // Features matching live site (Group-48096731-scaled.png)
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? '9-Rib Design' : 'Desain 9 Gelombang',
      description: isEn.value
        ? 'Provides stronger grip and a neat, modern appearance'
        : 'Menyediakan daya cengkram lebih kuat serta tampilan rapi dan modern',
      icon: '/assets/img/icon/water-waves 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Superior Durability' : 'Ketahanan Super',
      description: isEn.value
        ? 'Crafted from premium lightweight steel with anti-corrosion coating to withstand heat, rain, and high humidity.'
        : 'Terbuat dari baja ringan berkualitas premium dengan lapisan anti korosi yang mampu bertahan dari panas, hujan, dan kelembaban tinggi.',
      icon: '/assets/img/icon/courage 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Safety Capillary Groove System' : 'Sistem Tali Air Pengaman',
      description: isEn.value
        ? 'Innovative design preventing leaks and ensuring water does not penetrate roof joints'
        : 'Desain inovatif yang mencegah kebocoran dan memastikan air tidak masuk melalui celah atap',
      icon: '/assets/img/icon/stack 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Diverse Color Options' : 'Pilihan Warna Beragam',
      description: isEn.value
        ? 'Available in various elegant colors tailored to match your building architectural aesthetic'
        : 'Hadir dalam berbagai warna elegan yang bisa disesuaikan dengan desain bangunan Anda',
      icon: '/assets/img/icon/art 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Lightweight & Easy to Install' : 'Ringan & Mudah Dipasang',
      description: isEn.value
        ? 'Simplifies handling, accelerates installation, and saves labor time and costs'
        : 'Memudahkan instalasi dan menghemat waktu serta biaya tenaga kerja',
      icon: '/assets/img/icon/fabric 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Roll On Site (ROS) Facility' : 'Fasilitas Roll On Site (ROS)',
      description: isEn.value
        ? 'Lengths over 14 meters can use ROS directly on site'
        : '>14 M dapat menggunakan ROS',
      icon: '/assets/img/icon/rolling 1.png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Econine 765',
      code: 'ECONINE-680',
      lebarEfektif: '765 mm',
      tinggiGelombang: '15 mm',
      aplikasi: isEn.value
        ? 'Carport canopies, minimalist home terraces, commercial walkways, parking shelters, and modern residences.'
        : 'Kanopi carport, teras rumah minimalis, selasar pertokoan, shelter parkir, dan atap hunian modern.'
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
        ? 'Sharp-threaded SDS screw with EPDM washer for secure fastening to purlins without damaging the sheets.'
        : 'Baut SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada reng gording rangka atap tanpa merusak lembaran.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Use SDS screws every two wave valleys on outer purlins and ridge ends.',
    'Cut sheets only using manual shears or a nibbler (avoid abrasive cutting grinders to protect the Zinium coating).',
    'Ensure a minimum overlap of 150-200 mm on end-laps when installing multi-tier sheet runs.',
    'Tighten screws gradually with appropriate torque so the EPDM rubber washer seals firmly without cracking.'
  ] : [
    'Gunakan sekrup SDS setiap dua lembah gelombang pada tumpuan gording luar dan ujung bubungan atap.',
    'Potong lembaran hanya menggunakan gunting baja ringan manual atau nibbler (hindari gerinda potong panas agar lapisan Zinium tidak rusak).',
    'Pastikan overlap minimal 150-200 mm pada sambungan memanjang jika menggunakan dua lembaran bertingkat.',
    'Kencangkan sekrup secara bertahap dengan torsi pas agar washer karet EPDM menempel sempurna tanpa retak.'
  ])

  const productData = computed(() => ({
    title: 'Econine',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-econine.webp',
    introBadge: 'KENCANA 9-Rib Series',
    introHeading: isEn.value
      ? 'Dynamic High-Density 9-Rib Roofing with Superior Durability for Maximum Protection'
      : 'Atap 9 Gelombang Rapat Dinamis Berdaya Tahan Tinggi untuk Perlindungan Maksimal',
    introDescription: isEn.value
      ? 'Engineered with a nine-rib profile, rust-resistant coating, recyclable steel material, and an interlocking overlap system to help reduce the risk of leakage.'
      : 'Dirancang dengan profil sembilan gelombang dengan lapisan tahan karat dan material baja yang dapat didaur ulang, dilengkapi sistem overlapping untuk membantu mengurangi risiko kebocoran.',
    sideImage: '/assets/roofing-walling/atap/econine.png',
    technicalBannerBg: '/assets/roofing-walling/atap/econine-banner.webp',
    technicalBannerText: isEn.value
      ? 'Engineered to provide maximum protection, high durability, and an attractive aesthetic.'
      : 'Dirancang untuk memberikan perlindungan maksimal, daya tahan tinggi, dan tampilan yang menawan.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Econine.png',
    model3dUrl: '/assets/roofing-walling/atap/Econine.glb',
    installationVideoUrl: 'https://youtu.be/0YtaGG3Z2cY?si=pDzJwMmQg1yFlcxS'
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
