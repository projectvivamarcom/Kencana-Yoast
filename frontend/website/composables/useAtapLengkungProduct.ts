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

export const useAtapLengkungProduct = () => {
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
      label: isEn.value ? 'Protective Coating' : 'Lapisan pelindung',
      value: isEn.value ? 'Zinc – Aluminium (Zinium)' : 'Zinc – Aluminium'
    }
  ])

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'More Flexible Design' : 'Desain lebih fleksibel',
      image: '/assets/roofing-walling/atap/atap-lengkung-showcase-card1.webp',
      imageAlt: isEn.value ? 'More Flexible Design Curved Roof Kencana' : 'Desain lebih fleksibel Atap Lengkung Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Protection from Rain Splashes' : 'Perlindungan dari tampias hujan',
      image: '/assets/roofing-walling/atap/atap-lengkung-showcase-card2.webp',
      imageAlt: isEn.value ? 'Protection from Rain Splashes Curved Roof Kencana' : 'Perlindungan dari tampias hujan Atap Lengkung Kencana',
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
      name: 'Atap Lengkung 750',
      code: 'LENGKUNG-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '25 mm',
      technicalImage: '/assets/roofing-walling/atap/ecospan-750-tech.png',
      route: '/detail-produk-roofing-wailing-atap-atap-lengkung',
      aplikasi: isEn.value
        ? 'Curved shophouse canopies, modern home terraces, bus stop shelters, and office building walkways.'
        : 'Kanopi lengkung ruko, teras hunian modern, shelter halte bus, dan walkway gedung perkantoran.'
    },
    {
      name: 'Atap Lengkung 1000',
      code: 'LENGKUNG-1000',
      lebarEfektif: isEn.value ? '1,000 mm (1 Meter)' : '1.000 mm (1 Meter)',
      tinggiGelombang: '25 mm',
      technicalImage: '/assets/roofing-walling/atap/ecospan-1000-tech.png',
      route: '/detail-produk-roofing-wailing-atap-atap-lengkung',
      aplikasi: isEn.value
        ? 'Multipurpose building domes, airport hangars, sports facilities, and wide-span barrel vault roof structures.'
        : 'Kubah gedung serbaguna, hanggar bandara, fasilitas olahraga, dan struktur atap busur bentang lebar.'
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
        ? 'Sharp-threaded SDS screw with EPDM washer for secure fastening to curved framing without water seepage.'
        : 'Sekrup SDS berderat tajam dengan washer EPDM untuk mengikat kencang pada rangka lengkung tanpa rembesan air.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Seal Ring', value: 'EPDM Weather-Resistant' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure the curved purlin arch framing conforms accurately to the ordered sheet radius.',
    'Position the first sheet following the arch curve from the eave upward to the dome peak.',
    'Lock the side overlapping rib seams using SDS screws at each circular purlin support.',
    'Fasten stitch screws along the overlap flange to maintain arch tightness between purlin supports.'
  ] : [
    'Pastikan kelengkungan rangka busur gording telah sesuai dengan radius pesanan lembaran atap lengkung.',
    'Posisikan lembaran pertama mengikuti busur lengkung dari bawah ke puncak kubah.',
    'Kunci sambungan rusuk overlap samping dengan sekrup SDS pada setiap tumpuan gording melingkar.',
    'Pasang baut jahit pada sayap overlap untuk menjaga kerapatan busur di antara bentang tumpuan.'
  ])

  const productData = computed(() => ({
    title: 'Atap Lengkung',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-2',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-atap-lengkung.webp',
    introBadge: 'KENCANA Crimp Curve Series',
    introHeading: isEn.value
      ? 'Precision Curved Roof Profile with Proven Leak-Proof Safety Capillary Grooves'
      : 'Model Atap Lengkung Presisi dengan Alur Pengaman Anti Bocor Teruji',
    introDescription: isEn.value
      ? 'Lightweight steel curved roof that can be contoured following roof or canopy geometry, equipped with safety capillary grooves to help reduce the risk of leakage.'
      : 'Atap Lengkung baja ringan yang dapat dilengkungkan mengikuti bentuk atap atau kanopi, serta dilengkapi alur pengaman untuk membantu mengurangi risiko kebocoran.',
    sideImage: '/assets/roofing-walling/atap/atap-lengkung.png',
    showcaseImage: '/assets/roofing-walling/atap/detil-produk-atap-lengkung.webp',
    technicalBannerBg: '/assets/roofing-walling/atap/atap-lengkung-banner.webp',
    technicalBannerText: isEn.value
      ? 'Equipped with safety capillary grooves that help reduce the risk of leakage, even when the roof is formed into curves.'
      : 'Dilengkapi alur pengaman yang membantu mengurangi risiko kebocoran, meski atap telah dibentuk melengkung.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-atap-lengkung.png',
    model3dUrl: '/assets/roofing-walling/atap/atap-lengkung.png',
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
