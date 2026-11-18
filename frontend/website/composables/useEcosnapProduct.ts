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

export const useEcosnapProduct = () => {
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

  // Key metrics 4-column bar (replacing baked-in metric images with clean HTML code)
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '450 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '40 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.35 - 0.55 mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' },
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

  // 2-Column Showcase Cards in Pure HTML Code (Matching 3-Card Anatomy Graphic)
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Efficient Roof Drainage Area' : 'Tampungan area atap efisien',
      image: '/assets/roofing-walling/atap/ecosnap-showcase-card1.webp',
      imageAlt: isEn.value
        ? 'Efficient Roof Drainage Area Ecosnap 450 mm Kencana'
        : 'Tampungan area atap efisien Ecosnap 450 mm Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Watertight Leak-Proof Seam' : 'Sambungan rapat antibocor',
      image: '/assets/roofing-walling/atap/ecosnap-showcase-card2.webp',
      imageAlt: isEn.value
        ? 'Interlocking Watertight Seam Detail Ecosnap Kencana'
        : 'Detail Sambungan Rapat Interlocking Ecosnap Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'Heavy Duty Fastening & High Strength' : 'Pengikat kuat dan ketahanan tinggi',
      image: '/assets/roofing-walling/atap/ecosnap-showcase-card3.webp',
      imageAlt: isEn.value
        ? 'Ecosnap Fixing Snap Clip Kencana'
        : 'Klip Pengikat Fixing Snap Ecosnap Kencana',
      fit: 'cover'
    }
  ])

  // Features matching live site (Group-48096594-scaled.png)
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Concealed Boltless Fixing Without Piercing' : 'Tidak mengalami pelubangan( Boltless )',
      description: isEn.value
        ? 'Roof sheets are never pierced (Boltless), ensuring a clean architectural finish and 100% leak-proof reliability.'
        : 'Lembaran atap tidak mengalami pelubangan( Boltless ) sehingga memberikan penampilan yang indah dan 100% bebas bocor.',
      icon: '/assets/img/icon/nut-bolt 1 [Vectorized].png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Precision Locking Profile' : 'Profil pengunci',
      description: isEn.value
        ? 'Engineered with integrated locking ribs on the overlapping seam that lock adjacent sheets tightly together.'
        : 'Terdapat profil pengunci pada bibir overlapping yang mengunci rapat lembaran atap secara presisi.',
      icon: '/assets/img/icon/Union.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Concealed Fastener System' : 'Pengikat tersembunyi',
      description: isEn.value
        ? 'Concealed fastening hidden beneath the rib profile using heavy-duty high-tensile fixing straps.'
        : 'Sistem pengikat yang tersembunyi di bawah profil dan sistem penjepitan fixing strap yang kokoh.',
      icon: '/assets/img/icon/no-vision 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? '100% Leak Resistant' : 'Tahan bocor',
      description: isEn.value
        ? 'Delivers superior watertight resistance against heavy tropical downpours and lateral wind-driven splash.'
        : 'Memberikan ketahanan tinggi terhadap kebocoran air hujan deras dan rembesan tampias angin samping.',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Roll On Site (ROS) Available' : 'Fasilitas Roll On Site (ROS)',
      description: isEn.value
        ? 'Lengths exceeding 14 meters can be rolled directly on the project jobsite with zero longitudinal joints.'
        : '>14 M dapat menggunakan fasilitas Roll On Site (ROS) langsung di lokasi proyek tanpa sambungan memanjang.',
      icon: '/assets/img/icon/rolling 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'High Wind Load Resistance' : 'Menahan beban angin yang cukup kuat',
      description: isEn.value
        ? 'Concealed fixing strap system holds sheets securely across the entire span, verified storm suction safe.'
        : 'Sistem fixing strap menahan lembaran atap secara menyeluruh, teruji aman terhadap beban hisap angin badai.',
      icon: '/assets/img/icon/wind-shield 1.png'
    },
    {
      id: 'feat-7',
      title: isEn.value ? 'Lower Roof Lifetime Maintenance Costs' : 'Mengurangi biaya perawatan atap',
      description: isEn.value
        ? 'Free from exposed exterior screws that rust over time, cutting roof maintenance and repair costs.'
        : 'Bebas dari risiko sekrup luar yang berkarat, menghemat biaya perbaikan dan pemeliharaan atap jangka panjang.',
      icon: '/assets/img/icon/money 1.png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'Ecosnap 450',
      code: 'ECOSNAP-450',
      lebarEfektif: '450 mm',
      tinggiGelombang: '40 mm',
      aplikasi: isEn.value
        ? 'Modern residences, architectural vertical facades, commercial canopies, resort villas, and minimalist pavilions.'
        : 'Atap hunian modern, fasad vertikal bangunan, kanopi komersial, vila resort, dan paviliun minimalis berestetika tinggi.'
    }
  ])

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Ecosnap Zinium Fixing Snap' : 'Fixing Snap Ecosnap Zinium',
      subtitle: isEn.value ? 'Concealed Snap Clip' : 'Klip Pengunci Tersembunyi',
      image: '/assets/roofing-walling/atap/ecosnap-fixing-snap-clean.png',
      badge: isEn.value ? 'Original Component' : 'Komponen Orisinal',
      description: isEn.value
        ? 'Dedicated concealed snap-lock clip made from high-tensile Zinium steel to clamp roof sheet flanges without screws.'
        : 'Klip snap-lock tersembunyi khusus dari baja Zinium mutu tinggi untuk menjepit sayap lembaran atap secara presisi tanpa sekrup tembus.',
      specs: [
        { label: 'Material', value: isEn.value ? 'High Tensile Zinium Steel G550' : 'Baja Galvanis Zinium G550' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Interlock Seam Locking' : 'Pengunci Sambungan Interlock' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Purlin Fastener Screw' : 'Sekrup Pengikat Gording',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Ruspert Coated',
      description: isEn.value
        ? 'High-grade self-drilling screws with corrosion coating to secure snap fixing modules firmly to roof purlins.'
        : 'Sekrup pengebor mandiri kualitas tinggi berlapisan anti karat untuk mengikat modul fixing snap ke gording rangka atap secara kokoh.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 20 mm / 50 mm' },
        { label: isEn.value ? 'Coating' : 'Lapisan', value: isEn.value ? 'Tropical Anti-Corrosion Ruspert' : 'Ruspert Anti Karat Tropis' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Mount the first fixing snap module onto the purlin with precision 450 mm module spacing using SDS screws.',
    'Position the first Ecosnap sheet and press the roof rib flange onto the fixing snap clip until it clicks tightly into place.',
    'Interlock the flange of the second sheet over the rib of the first sheet so the snap-lock system fastens uniformly from ridge to gutter.',
    'Inspect seam straightness and tightness along the sheet line to ensure 100% watertightness and optimal aesthetics.'
  ] : [
    'Pasang modul fixing snap pertama pada gording dengan perataan jarak presisi sesuai modul 450 mm menggunakan baut SDS.',
    'Posisikan lembaran Ecosnap pertama dan tekan sayap gelombang atap ke klip fixing snap hingga terdengar bunyi klik rapat.',
    'Kaitkan sayap lembaran kedua di atas rusuk sayap pertama hingga sistem snap-lock terkunci seragam dari ujung bubungan ke talang.',
    'Periksa kelurusan dan kerapatan sambungan sepanjang garis lembaran untuk menjamin kekedapan air 100% dan estetika optimal.'
  ])

  const productData = computed(() => ({
    title: 'Ecosnap 450',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-ecosnap.png',
    introBadge: 'KENCANA Architectural Standing Seam Series',
    introHeading: isEn.value
      ? 'Concealed Snap-Lock Interlocking Roof with Modern Minimalist Aesthetics'
      : 'Atap Snap-Lock Interlocking Bebas Sekrup Luar dengan Estetika Minimalis Modern',
    introDescription: isEn.value
      ? 'Designed with a concealed boltless fastening system and a width under 50 cm for more practical installation, a neat roof appearance, and reduced risk of leakage.'
      : 'Dirancang dengan sistem pengikat tersembunyi tanpa baut dan lebar kurang dari 50 cm untuk pemasangan yang lebih praktis, tampilan atap yang rapi, serta membantu mengurangi risiko kebocoran.',
    sideImage: '/assets/roofing-walling/atap/ecosnap.png',
    technicalBannerBg: '/assets/roofing-walling/atap/banner-ecosnap.webp',
    technicalBannerText: isEn.value
      ? 'Concealed fastening system, Ecosnap 450 is easier to install without exposed screws.'
      : 'Sistem pengikat tersembunyi, Ecosnap 450 lebih mudah dipasang tanpa sekrup terbuka.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-ecosnap1.png',
    model3dUrl: '/assets/roofing-walling/atap/Ecosnap.glb',
    installationVideoUrl: 'https://youtu.be/62fx3A0DuEo?si=kR2dH3WT4dz1x75j'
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
