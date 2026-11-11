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

export const useUpvcProduct = () => {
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

  // uPVC specific color palette (Putih Doff & Biru)
  const colorSwatches = computed<ColorSwatchItem[]>(() => [
    {
      id: 'putih-doff',
      name: isEn.value ? 'Matte White (Solid White)' : 'Putih Doff (Solid White)',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-putih-doff.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-putih-doff-300x216.png',
      description: isEn.value ? 'Maximum Heat Reflective Matte White' : 'Putih Doff Penolak Panas Maksimal'
    },
    {
      id: 'biru',
      name: isEn.value ? 'Blue' : 'Biru',
      bgPattern: '/assets/roofing-walling/atap/swatch-clean-biru-doff.png',
      maskImage: '/assets/roofing-walling/atap/Mask-group-biru-300x216.png',
      description: isEn.value ? 'Aesthetic Cool Blue' : 'Biru Sejuk Estetik'
    }
  ])

  // Key metrics 4-column bar (pure HTML code)
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '750 mm' },
    { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '40 mm' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '11 mm' },
    { label: isEn.value ? 'Maximum Length' : 'Panjang Maksimum', value: 'Custom' }
  ])

  // Parameter specifications (clean typography matching mockup)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: isEn.value ? 'Material' : 'Bahan',
      value: 'Unplasticized Polyvinyl Chloride'
    },
    {
      label: isEn.value ? 'Slope Angle' : 'Sudut Kemiringan',
      value: isEn.value ? '5° Minimum – 60° Maximum' : '5° Maksimal 60°'
    }
  ])

  // 2-Column Showcase Cards in Pure HTML Code
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      title: isEn.value ? 'Dampens Heat & Sound' : 'Meredam panas dan suara',
      image: '/assets/roofing-walling/atap/upvc-showcase-card1.webp',
      imageAlt: isEn.value ? 'uPVC Roofing Kencana' : 'Atap uPVC Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      title: isEn.value ? 'Cooler Indoor Environment' : 'Ruangan lebih sejuk',
      image: '/assets/roofing-walling/atap/upvc-showcase-card2.webp',
      imageAlt: isEn.value ? 'uPVC Watertight Seam Kencana' : 'Sambungan Kedap uPVC Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      title: isEn.value ? 'UV Ray Protection' : 'Perlindungan sinar UV',
      image: '/assets/roofing-walling/atap/upvc-showcase-card3.webp',
      imageAlt: isEn.value ? 'UV Ray Protection uPVC Kencana' : 'Perlindungan Sinar UV uPVC Kencana',
      fit: 'cover'
    }
  ])

  // Features converted into pure HTML cards with Lucide icons
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'Easy to Install' : 'Mudah dipasang',
      description: isEn.value
        ? 'Easy to install and environmentally friendly'
        : 'Mudah dipasangan dan ramah lingkungan',
      icon: '/assets/img/icon/setting 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Cool & Sun-Resistant' : 'Sejuk dan tahan terhadap sinar matahari',
      description: isEn.value
        ? 'Insulates against solar heat, keeping indoor rooms consistently cool'
        : 'Meredam panas sinar matahari menjaga ruangan tetap sejuk',
      icon: '/assets/img/icon/cool 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Leak Resistant' : 'Tahan terhadap kebocoran',
      description: isEn.value
        ? 'Provides superior resistance against rainwater leakage'
        : 'Memberikan ketahanan tinggi terhadap kebocoran air hujan',
      icon: '/assets/img/icon/rain (1) 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'High Rain Discharge Capacity' : 'Daya tampung curah hujan tinggi',
      description: isEn.value
        ? 'Maximum water flow capacity engineered for heavy rainfall'
        : 'Kapasitas aliran air maksimal untuk curah hujan tinggi',
      icon: '/assets/img/icon/rain (3) 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Manufactured with high-quality non-corrosive materials'
        : 'Memakai bahan yang berkualitas',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png'
    }
  ])

  // Modular types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: 'uPVC Twin-Wall 750',
      code: 'UPVC-TWINWALL-750',
      lebarEfektif: '750 mm',
      tinggiGelombang: '40 mm',
      aplikasi: isEn.value
        ? 'Chemical factories, fertilizer storage warehouses, luxury canopies, modern livestock farms, industrial workshops, and coastal marine buildings.'
        : 'Pabrik kimia, gudang pupuk, kanopi hunian mewah, peternakan modern, workshop industri, dan bangunan di pesisir pantai.'
    }
  ])

  // Compatible accessories with clean cropped product images (no raster text)
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Special Weather Seal Fastener Screw' : 'Baut Khusus Ber-Ring Weather Seal',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weather Seal Cap',
      description: isEn.value
        ? 'Anti-rust SDS screw equipped with waterproof uPVC seal cap to prevent gaps at screw penetrations.'
        : 'Sekrup SDS anti karat dilengkapi topi pelindung seal karet uPVC kedap air untuk mencegah celah pada lubang sekrup.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 75 mm' },
        { label: 'Seal Cap', value: 'uPVC Matching Color Cap' }
      ]
    }
  ])

  // Step-by-step installation instructions in pure HTML code
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure maximum purlin spacing of 1.2 meters to guarantee optimal deflection control for twin-wall uPVC sheets.',
    'Pre-drill pilot holes at wave crests with a diameter 2-3 mm larger than the screw diameter for thermal expansion clearance.',
    'Use specialized SDS screws fitted with waterproof uPVC rubber seal caps.',
    'Fasten screws sufficiently until the rubber seal seats flush without compressing the corrugated profile excessively.'
  ] : [
    'Pastikan jarak gording maksimum 1,2 meter untuk menjamin lendutan optimal lembaran uPVC twin-wall.',
    'Bor lubang awal pada puncak gelombang dengan diameter 2-3 mm lebih besar dari diameter sekrup untuk ruang pemuaian termal.',
    'Gunakan sekrup SDS khusus yang dilengkapi topi pelindung seal karet uPVC kedap air.',
    'Kencangkan baut secukupnya hingga seal karet menempel rata tanpa menekan profil secara berlebihan.'
  ])

  const productData = computed(() => ({
    title: 'uPVC',
    category: 'Roofing & Walling',
    parentCategory: 'Roofing & Walling',
    parentCategoryUrl: '/produk-roofing-wailling-atap',
    subCategory: isEn.value ? 'Roofing' : 'Atap',
    subCategoryUrl: '/produk-roofing-wailling-atap',
    heroBgImage: '/assets/roofing-walling/atap/hero/hero-upvc.png',
    introBadge: 'KENCANA Premium uPVC Twin-Wall Series',
    introHeading: isEn.value
      ? 'Twin-Wall Hollow uPVC Roofing Dampening Heat & Sound for Maximum Comfort'
      : 'Atap uPVC Dinding Ganda Berongga Meredam Panas & Suara untuk Kesejukan Maksimal',
    introDescription: isEn.value
      ? 'Engineered with a hollow twin-wall structure and double-layer profile to help dampen heat and reduce leakage risks, keeping rooms cooler and more comfortable.'
      : 'Dirancang dengan struktur berongga dan profil dua lapis untuk membantu meredam panas serta mengurangi risiko kebocoran, sehingga ruangan terasa lebih sejuk dan nyaman.',
    sideImage: '/assets/roofing-walling/atap/upvc.png',
    technicalBannerBg: '/assets/roofing-walling/atap/atap-upvc-banner.webp',
    technicalBannerBgPosition: 'center right',
    technicalBannerText: isEn.value
      ? 'This product effectively reduces heat and noise, keeping indoor spaces cool, quiet, and comfortable.'
      : 'Produk ini mampu mereduksi panas dan kebisingan sehingga membuat ruangan tetap sejuk dan nyaman.',
    technicalDrawingImage: '/assets/roofing-walling/atap/spek-upvc.png',
    model3dUrl: '/assets/roofing-walling/atap/UPVC.glb',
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
