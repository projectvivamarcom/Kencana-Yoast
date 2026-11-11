import { getNeutralColorSwatches } from '~/composables/useRoofingColors'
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

export const useKanalumProduct = () => {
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

  // Active navigation sections matching rendered layout
  const navSections = computed<NavSectionItem[]>(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' }
  ])

  const colorSwatches: ColorSwatchItem[] = getNeutralColorSwatches()

  // Key metrics 4-column bar matching live site
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Dimensions' : 'Dimensi Profil', value: 'C100 s/d C150' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '1.00 – 2.25 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: isEn.value ? '6 Meters' : '6 Meter' },
    { label: isEn.value ? 'Material' : 'Bahan', value: 'Kanalum GL & Zimag' }
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material' : 'Bahan',
      value: 'Kanalum GL & Kanalum Zimag'
    },
    {
      label: isEn.value ? 'Kanalum GL Thickness' : 'Ketebalan Kanalum GL',
      value: '1.00 | 1.80 | 2.00 | 2.20 | 2.25 mm'
    },
    {
      label: isEn.value ? 'Kanalum Zimag Thickness' : 'Ketebalan Kanalum Zimag',
      value: '1.80 | 2.00 | 2.05 | 2.20 | 2.25 mm'
    },
    {
      label: isEn.value ? 'Profile Dimensions' : 'Profil Dimensi',
      value: 'C100 (100×30×15), C120 (100×50×20), C125 (125×50×20), C150 (150×50×20) mm'
    },
    {
      label: isEn.value ? 'Length' : 'Panjang',
      value: isEn.value ? '6 Meters' : '6 Meter'
    },
    {
      label: isEn.value ? 'Material SNI' : 'SNI Material',
      value: 'SNI BjLAS 4096'
    }
  ])

  // Showcase Cards matching Figma design
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Sturdier Structural Frame' : 'Struktur lebih kokoh',
      image: '/assets/struktural/showcase-kanalum-kokoh.webp',
      imageAlt: isEn.value ? 'Sturdier Structural Frame Kanalum KENCANA' : 'Struktur lebih kokoh Kanalum KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Precision Profile' : 'Profil yang presisi',
      image: '/assets/struktural/showcase-kanalum-az100.webp',
      imageAlt: isEn.value ? 'Precision Profile Kanalum KENCANA' : 'Profil yang presisi Kanalum KENCANA',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Rust Resistant Without Paint' : 'Tahan karat tanpa cat',
      image: '/assets/struktural/showcase-kanalum-tahan-karat.webp',
      imageAlt: isEn.value ? 'Rust Resistant Without Paint Kanalum KENCANA' : 'Tahan karat tanpa cat Kanalum KENCANA',
      fit: 'cover'
    }
  ])

  // Features list
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Guaranteed Thickness & Certified AZ Coating' : 'Ketebalan dan AZ Pasti terjamin',
      description: isEn.value ? 'Compliant with Indonesian National Standard Law SNI NO. 8399 2017' : 'Sesuai UU SNI NO. 8399 2017',
      iconName: 'thickness 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'High Tensile Material G550 (550 MPa)' : 'Material G.550 (Tensile Strength)',
      description: isEn.value ? 'Certified with SNI BjLAS 4096:2007/2019 standards' : 'Sudah memiliki SNI BjLAS 4096:2007/2019',
      iconName: 'courage 1 [Vectorized].png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Reinforced Stiffener Rib Profile' : 'Profil memiliki rusuk pengaku',
      description: isEn.value ? 'Delivers enhanced structural strength and rigidity' : 'Sehingga kekuatan produk lebih kuat dan kokoh',
      iconName: 'silhouette 1 [Vectorized].png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Product Backed by Official IPR / Patent Recognition' : 'Produk sudah mendapatkan rekomendasi HAKI',
      description: isEn.value ? 'Innovative profile design officially certified with IPR patent rights' : 'Desain profil inovatif yang resmi bersertifikat HAKI',
      iconName: 'certificate 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Supported by MaxiCAD Engineering Software' : 'Memiliki software MaxiCAD',
      description: isEn.value ? 'For precise structural framework and load engineering calculations' : 'Untuk perhitungan struktur rangka dan beban',
      iconName: 'software 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Laboratory Tensile Strength Certified' : 'Memiliki uji kekuatan tarik (Lab)',
      description: isEn.value ? 'Rigorously tested by independent laboratories to ensure maximum tensile strength' : 'Teruji laboratorium independen untuk memastikan kekuatan tarik maksimal',
      iconName: 'test-tubes 1 [Vectorized].png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Visible Sparkling Spangle Crystal Coating' : 'Spangle/bunga baja nampak jelas',
      description: isEn.value ? 'Distinct visible steel spangle crystallization indicating optimal coating quality' : 'Kristalisasi spangle baja nampak jelas menandakan mutu lapisan optimal',
      iconName: 'pattern-2 1 [Vectorized].png'
    },
    {
      id: 'feat-8',
      title: isEn.value ? 'Anti-Corrosion Zinium Steel' : 'Tahan Karat',
      description: isEn.value ? 'Galvalume alloy material renowned for superior rust and corrosion resistance' : 'Material galvalum bahan yang dikenal memiliki daya tahan terhadap karat dan korosi',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Kanalum C100 (100×30×15 mm)',
      code: 'KANALUM-C100',
      lebarEfektif: isEn.value ? 'Height 100 mm | Flange 30 mm' : 'Tinggi 100 mm | Sayap 30 mm',
      tinggiGelombang: isEn.value ? 'Lip 15 mm' : 'Bibir 15 mm',
      aplikasi: isEn.value ? 'Length 6 Meters — Short-span roof purlins and canopies.' : 'Panjang 6 Meter — Gording rangka atap bentang pendek dan kanopi ruko.'
    },
    {
      name: 'Kanalum C120 (100×50×20 mm)',
      code: 'KANALUM-C120',
      lebarEfektif: isEn.value ? 'Height 100 mm | Flange 50 mm' : 'Tinggi 100 mm | Sayap 50 mm',
      tinggiGelombang: isEn.value ? 'Lip 20 mm' : 'Bibir 20 mm',
      aplikasi: isEn.value ? 'Length 6 Meters — Wide-flange medium purlins for industrial canopies.' : 'Panjang 6 Meter — Gording sayap lebar untuk kanopi dan bangunan komersial.'
    },
    {
      name: 'Kanalum C125 (125×50×20 mm)',
      code: 'KANALUM-C125',
      lebarEfektif: isEn.value ? 'Height 125 mm | Flange 50 mm' : 'Tinggi 125 mm | Sayap 50 mm',
      tinggiGelombang: isEn.value ? 'Lip 20 mm' : 'Bibir 20 mm',
      aplikasi: isEn.value ? 'Length 6 Meters — Medium-span factory roof purlins.' : 'Panjang 6 Meter — Gording atap pabrik dan gudang bentang menengah.'
    },
    {
      name: 'Kanalum C150 (150×50×20 mm)',
      code: 'KANALUM-C150',
      lebarEfektif: isEn.value ? 'Height 150 mm | Flange 50 mm' : 'Tinggi 150 mm | Sayap 50 mm',
      tinggiGelombang: isEn.value ? 'Lip 20 mm' : 'Bibir 20 mm',
      aplikasi: isEn.value ? 'Length 6 Meters — Wide-span roof purlins for logistics warehouses and hangars.' : 'Panjang 6 Meter — Gording atap bentang lebar pergudangan logistik dan hanggar.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Sag Rod (Trekstang)',
      subtitle: isEn.value ? 'Purlin Weak-Axis Tension Stiffener' : 'Batang Pengaku Sumbu Lemah Gording',
      image: '/assets/pendukung/baut.webp',
      badge: 'Bracing',
      description: isEn.value ? 'Threaded steel tension rod stiffener for Kanalum purlins to maintain spacing and alignment.' : 'Batang besi ulir pengaku gording kanalum untuk menjaga jarak dan kelurusan sumbu purlin.',
      specs: [
        { label: isEn.value ? 'Finishing' : 'Finishing', value: 'Electro Galvanized' },
        { label: isEn.value ? 'Application' : 'Aplikasi', value: isEn.value ? 'Purlin Stiffener' : 'Pengaku Gording' }
      ]
    },
    {
      name: 'Besi Wide Flange (WF)',
      subtitle: isEn.value ? 'Main Portal Structural Rafter Beam' : 'Balok Rafter Struktural Portal Utama',
      image: '/assets/struktural/prod-sub-wide-flange.webp',
      badge: 'Portal Beam',
      description: isEn.value ? 'Primary structural rafter beam providing support for Kanalum purlins in building roof framing.' : 'Balok rafter struktural utama tempat kanalum bertumpu sebagai gording atap gedung.',
      specs: [
        { label: isEn.value ? 'Standard' : 'Standar', value: isEn.value ? 'Structural SNI' : 'SNI Struktural' },
        { label: isEn.value ? 'Quality' : 'Kualitas', value: 'High Tensile Beam' }
      ]
    },
    {
      name: 'Gording Cleat (Plat Siku Dudukan)',
      subtitle: isEn.value ? 'Beam Connection Bolted Cleat Plate' : 'Plat Kupingan Baut Sambungan Balok',
      image: '/assets/struktural/card-clean-furing-bracket.png',
      badge: 'Cleat Connector',
      description: isEn.value ? 'Connecting bracket plate between WF portal beams and Kanalum purlins.' : 'Plat dudukan sambungan baut antara balok WF portal dan profil kanalum.',
      specs: [
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '4.5 - 6.0 mm' },
        { label: isEn.value ? 'Type' : 'Tipe', value: isEn.value ? 'Flanged Angle Plate' : 'Plat Siku Bersayap' }
      ]
    },
    {
      name: 'Atap Gelombang Zinium Kencana',
      subtitle: isEn.value ? 'Wide-Span Industrial Roof Cladding' : 'Penutup Atap Industri Bentang Lebar',
      image: '/assets/roofing-walling/atap/ecospan-cutout.png',
      badge: 'Roof Sheet',
      description: isEn.value ? 'Wide-span corrugated roofing profiles such as Ecospan, Ecotrim, and Airclad mounted on Kanalum purlins.' : 'Penutup atap bentang lebar seperti Ecospan, Ecotrim, dan Airclad yang terpasang di atas gording kanalum.',
      specs: [
        { label: isEn.value ? 'Coating' : 'Lapisan', value: 'Zinium AZ150' },
        { label: isEn.value ? 'Warranty' : 'Garansi', value: isEn.value ? 'Official Kencana' : 'Resmi Kencana' }
      ]
    }
  ])

  // Installation steps
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure Wide Flange (WF) steel rafters or main portal frames are stably erected and secured with bracing.',
    'Mount purlin cleats on the top flange of WF beams according to planned purlin spacing centers.',
    'Lift KENCANA Kanalum profiles and position over cleats, verifying sag rod support holes are in the correct orientation.',
    'Fasten high-tensile connection bolts securely between Kanalum web and purlin cleat plates.',
    'Install sag rods through support holes to lock purlin alignment and squareness before roofing sheets are fastened.'
  ] : [
    'Pastikan balok rafter baja Wide Flange (WF) atau portal utama telah terpasang stabil dan terikat bracing.',
    'Pasang plat siku gording (cleat) pada sayap atas balok WF sesuai jarak sumbu gording yang direncanakan.',
    'Angkat profil Kanalum KENCANA dan posisikan di atas cleat, pastikan lubang support trekstang berada pada orientasi yang benar.',
    'Kencangkan baut sambungan mutu tinggi antara badan Kanalum dan plat cleat gording.',
    'Pasang batang trekstang (sag rod) melewati lubang support untuk mengunci kelurusan gording sebelum lembaran atap disekrup.'
  ])

  const productData = computed(() => ({
    title: 'Kanalum',
    category: 'Kanalum',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Heavy Steel Framing' : 'Rangka Baja Berat',
    subCategoryUrl: '/produk-sub-struktural-rangka-baja-berat',
    heroBgImage: '/assets/struktural/hero-kanalum.webp',
    introBadge: isEn.value ? 'Alternative to Conventional CNP with Zinium AZ 100 Coating' : 'Pengganti CNP Baja Konvensional Lapis Zinium AZ 100',
    introHeading: 'Kanalum',
    introDescription: isEn.value
      ? 'Kanalum is an advanced alternative to conventional black CNP, pre-coated with Hot-Dip Aluminium-Zinc 100 g/m² to deliver maintenance-free rust resistance without on-site painting.'
      : 'Alternatif profil CNP konvensional dengan lapisan Aluminium-Zinc (AZ) 100 g/m² untuk meningkatkan ketahanan terhadap korosi dan mengurangi kebutuhan perawatan.',
    sideImage: '/assets/struktural/prod-kanalum-clean.png',
    horizontalProductImage: '/assets/struktural/prod-kanalum-clean.png',
    technicalBannerBg: '/assets/struktural/banner-kanalum-tech.webp',
    technicalBannerText: isEn.value
      ? 'An alternative replacement for conventional steel CNP with an Aluminium-Zinc (hot-dip) 100 g/m² coating.'
      : 'Alternatif pengganti CNP baja konvensional dengan lapisan Aluminium-Seng (hot-dip) 100 g/m².',
    technicalDrawingImage: '/assets/struktural/spek-kanalum-teknis.png',
    model3dUrl: '/assets/struktural/Kanalum-C150.glb',
    installationVideoUrl: 'https://www.youtube-nocookie.com/embed/g2D2qUe173E'
  }))

  return {
    productData,
    navSections,
    colorSwatches,
    selectedColor,
    keyMetrics,
    specDetails,
    showcaseItems,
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
