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

export const useEcotrimProduct = () => {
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
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '1060 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '25 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '(0.25 - 0.35) mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' }
  ])

  // Parameter specifications (pure HTML table)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550'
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

  // 3 Visual Feature Cards (Matching live site detil-produk-ecotrim without raster text)
  const visualCards = computed(() => [
    {
      id: 'tampungan',
      title: isEn.value ? 'Wider Roof Drainage Area' : 'Tampungan area atap lebih luas',
      image: '/assets/roofing-walling/atap/ecotrim-card-tampungan-clean.webp',
      alt: isEn.value ? 'Wider Roof Drainage Area - Ecotrim 1060' : 'Tampungan area atap lebih luas - Ecotrim 1060'
    },
    {
      id: 'sambungan',
      title: isEn.value ? 'Watertight\nLeak-Proof\nSeam' : 'Sambungan\nrapat\nantibocor',
      image: '/assets/roofing-walling/atap/ecotrim-card-sambungan-clean.webp',
      alt: isEn.value ? 'Watertight Leak-Proof Seam - Ecotrim 1060' : 'Sambungan rapat antibocor - Ecotrim 1060'
    },
    {
      id: 'daya-alir',
      title: isEn.value ? 'Optimal\nFlow Rate' : 'Daya Alir\nOptimal',
      image: '/assets/roofing-walling/atap/ecotrim-card-dayaalir-clean.webp',
      alt: isEn.value ? 'Optimal Flow Rate - Ecotrim 1060' : 'Daya Alir Optimal - Ecotrim 1060'
    }
  ])

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Wider Roof Drainage Area' : 'Tampungan area atap lebih luas',
      image: '/assets/roofing-walling/atap/ecotrim-showcase-card1.webp',
      imageAlt: isEn.value ? 'Wider Roof Drainage Area - Ecotrim 1060' : 'Tampungan area atap lebih luas - Ecotrim 1060',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Watertight Leak-Proof Seam' : 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/ecotrim-showcase-card2.webp',
      imageAlt: isEn.value ? 'Watertight Leak-Proof Seam - Ecotrim 1060' : 'Sambungan rapat antibocor - Ecotrim 1060',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Optimal Flow Rate' : 'Daya alir optimal',
      image: '/assets/roofing-walling/atap/ecotrim-showcase-card3.webp',
      imageAlt: isEn.value ? 'Optimal Flow Rate - Ecotrim 1060' : 'Daya Alir Optimal - Ecotrim 1060',
      fit: 'cover'
    }
  ])

  // Features matching live site (Group-48096647-scaled.png)
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Fast & Easy Installation' : 'Mudah Cepat',
      description: isEn.value
        ? 'Quick installation with neat and aligned finished results'
        : 'Pemasangan cepat dengan hasil akhir rapi dan sejajar',
      icon: '/assets/img/icon/practice 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Precision Locking Profile' : 'Profil pengunci',
      description: isEn.value
        ? 'Equipped with a locking profile on the overlapping seam'
        : 'Terdapat profil pengunci pada bibir overlapping',
      icon: '/assets/img/icon/Union.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Manufactured with high-grade premium materials'
        : 'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Leak Resistant' : 'Tahan bocor',
      description: isEn.value
        ? 'Provides superior resistance against water leakage'
        : 'Memberikan ketahanan tinggi terhadap kebocoran',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-5',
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
      name: 'Ecotrim 1060',
      code: 'ECOTRIM-1060',
      lebarEfektif: '1.060 mm',
      tinggiGelombang: '25 mm',
      aplikasi: isEn.value
        ? 'Factory roofing, modern warehousing, public facility canopies, commercial buildings, and industrial cladding walls.'
        : 'Atap pabrik, pergudangan modern, kanopi fasilitas publik, gedung komersial, dan dinding cladding industri.'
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
        ? 'High-grade rust-resistant coated SDS screw equipped with leak-proof elastic EPDM washer to fasten the crest to the framing purlin.'
        : 'Baut SDS berkualitas tinggi berpelapis anti karat dilengkapi washer EPDM elastis anti bocor untuk mengikat puncak rusuk ke gording rangka.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    },
    {
      name: isEn.value ? 'Thermal & Acoustic Shield Insulation' : 'Insulasi Peredam Panas & Suara',
      subtitle: 'Thermal & Acoustic Shield',
      image: '/assets/roofing-walling/atap/atap-insulasi-clean.png',
      badge: 'Thermal Barrier',
      description: isEn.value
        ? 'Double-sided aluminium bubble foil thermal insulation to maintain cool indoor temperatures in buildings/warehouses and dampen rain sound.'
        : 'Peredam panas bubble foil aluminium double side untuk menjaga kesejukan suhu ruangan gedung/pabrik serta meredam suara hujan.',
      specs: [
        { label: isEn.value ? 'Type' : 'Tipe', value: 'Aluminium Double Foil Foam' },
        { label: isEn.value ? 'Efficiency' : 'Efisiensi', value: isEn.value ? 'Reduces Temp up to 8°C' : 'Meredam Suhu s/d 8°C' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure the roof framing structure or purlins are installed level and parallel according to KENCANA technical span recommendations.',
    'Install the first Ecotrim sheet perpendicular to the gutter line and drive SDS screws through the wave rib crests.',
    'Position the subsequent sheet overlapping the side ribs until they nest and lock tightly together.',
    'Reinforce overlapping seams with stitch screws every 50 cm to prevent capillary seepage caused by wind pressure.'
  ] : [
    'Pastikan struktur rangka atap atau gording telah terpasang sejajar dengan jarak bentang rekomendasi teknisi KENCANA.',
    'Pasang lembaran Ecotrim pertama tegak lurus terhadap garis talang dan pasang sekrup SDS pada rusuk gelombang puncak.',
    'Posisikan lembaran berikutnya dengan menumpangkan sisi rusuk overlapping hingga saling mengunci rapat.',
    'Perkuat pertemuan sayap overlap dengan baut jahit setiap jarak 50 cm untuk mencegah celah kapilaritas akibat tiupan angin.'
  ])

  const productData = computed(() => ({
    title: 'Ecotrim 1060',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-ecotrim.jpg',
    introBadge: 'KENCANA 5-Rib Anti-Dent Series',
    introHeading: isEn.value
      ? 'Extra-Wide 1060 mm 5-Rib Roof Innovation with Stiff Dent-Resistant Profile'
      : 'Inovasi Atap 5 Gelombang Ekstra Lebar 1060 mm dengan Profil Kaku Tidak Mudah Penyok',
    introDescription: isEn.value
      ? 'Featuring a five-rib profile, rust-resistant coating, recyclable steel material, and an interlocking overlap system to help reduce the risk of leakage.'
      : 'Hadir dengan profil lima gelombang, lapisan tahan karat, dan material baja yang dapat didaur ulang, serta sistem overlapping untuk membantu mengurangi risiko kebocoran.',
    sideImage: '/assets/roofing-walling/atap/ecotrim.png',
    technicalBannerBg: '/assets/roofing-walling/atap/banner-ecotrim.jpg',
    technicalBannerText: isEn.value
      ? 'Interlocking overlap system helps reduce the risk of leakage on the roof.'
      : 'Sistem overlapping yang saling mengunci membantu mengurangi risiko kebocoran pada atap.',
    technicalDrawingImage: '/assets/roofing-walling/atap/Detail-Produk-Ecotrim-1060.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecotrim.glb',
    installationVideoUrl: 'https://youtu.be/ZFsiq30lcuk?si=UgGiVr4mFdfkmOZ_'
  }))

  return {
    productData,
    navSections,
    colorSwatches,
    keyMetrics,
    specDetails,
    visualCards,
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
