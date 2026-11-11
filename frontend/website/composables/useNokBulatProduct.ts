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

export const useNokBulatProduct = () => {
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
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' },
    { id: 'Aksesoris&Penunjang', label: isEn.value ? 'Accessories & Support' : 'Aksesori & Penunjang' },
    { id: 'Instalasi', label: isEn.value ? 'Installation' : 'Instalasi' }
  ])

  const colorSwatches: ColorSwatchItem[] = getZiniumColorSwatches()

  // Key metrics 4-column bar
  const keyMetrics = computed<RoofingMetric[]>(() => [
    { label: isEn.value ? 'Profile Width' : 'Lebar Profil', value: '210 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '90 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '0,90 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.40 mm' }
  ])

  // Parameter specifications (right side beside 3D viewer)
  const specDetails = computed<RoofingSpecDetail[]>(() => [
    {
      label: 'Material',
      value: 'Zinium® G550',
      entries: [
        { value: 'Zinium® G550', sublabel: isEn.value ? 'Minimum yield strength 5500 kg/cm²' : 'Tegangan leleh minimum 5500 kg/cm2' },
        { value: 'Zinium® G300', sublabel: isEn.value ? 'for colored ridge products' : 'untuk produk Nok berwarna' }
      ]
    },
    {
      label: isEn.value ? 'Material Standard' : 'SNI Material',
      value: '4096:2017'
    },
    {
      label: isEn.value ? 'Coating Protection' : 'Lapisan pelindung',
      value: 'Zinc – Aluminium'
    }
  ])

  // Showcase Cards
  const showcaseItems = computed<RoofingShowcaseItem[]>(() => [
    {
      id: 'showcase-1',
      badge: 'Aerodynamic Half Round',
      title: isEn.value ? 'Sturdy Curved Profile' : 'Profil lengkungan kokoh',
      description: isEn.value
        ? 'The sleek semi-circular shape not only adds elegance to the roofline but also minimizes storm wind drag, making it a very safe choice for coastal and highland areas.'
        : 'Bentuk setengah lingkaran yang halus tidak hanya menambah keindahan atap tetapi juga meminimalkan hambatan angin badai, menjadikannya pilihan sangat aman bagi wilayah pesisir dan dataran tinggi.',
      image: '/assets/roofing-walling/aksesoris/nok-bulat-showcase-card1.webp',
      imageAlt: isEn.value ? 'Kencana Nok Bulat Arch Curve View' : 'Nok Bulat Kencana Tampak Lengkung Busur',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Leakproof Protection',
      title: isEn.value ? 'Protection Against Wind-Driven Rain' : 'Perlindungan dari tampias hujan',
      description: isEn.value
        ? 'Precision overlapping between round ridge sheets guarantees no water seepages into the attic or ceiling structure.'
        : 'Sistem tumpangan presisi antar-lembaran nok bulat memastikan tidak ada celah air merembes masuk ke bagian loteng atau plafon bangunan.',
      image: '/assets/roofing-walling/aksesoris/nok-bulat-showcase-card2.webp',
      imageAlt: isEn.value ? 'Stepped Longitudinal Profile of Kencana Nok Bulat' : 'Profil Memanjang Bertingkat Nok Bulat Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Aerodynamic Finish',
      title: isEn.value ? 'Modern & Elegant Design' : 'Desain modern & elegan',
      description: isEn.value
        ? 'Lends an architectural luxury accent to the roof apex with superior anti-corrosion durability from Zinium steel.'
        : 'Memberikan sentuhan arsitektur mewah pada puncak atap dengan ketahanan anti korosi unggul dari baja Zinium.',
      image: '/assets/roofing-walling/aksesoris/nok-bulat-showcase-card3.webp',
      imageAlt: isEn.value ? 'Kencana Nok Bulat 3D Perspective Angle' : 'Nok Bulat Kencana Sudut Perspektif 3D',
      fit: 'cover'
    }
  ])

  // Features list
  const features = computed<RoofingFeatureItem[]>(() => [
    {
      id: 'feat-1',
      title: isEn.value ? 'High-Quality Material' : 'Material berkualitas tinggi',
      description: isEn.value
        ? 'Made from Bj. LAS G550 high-tensile steel with minimum tensile strength of 550 MPa, providing extra resistance against loads and impacts.'
        : 'Terbuat dari baja ringan Bj. LAS G550 dengan kekuatan tarik minimal 550 MPa, memberikan daya tahan ekstra terhadap beban dan benturan.',
      iconName: 'coil (1) 1.png'
    },
    {
      id: 'feat-2',
      title: isEn.value ? 'Lightweight & Easy to Install' : 'Ringan & Mudah Dipasang',
      description: isEn.value
        ? 'Lightweight profile facilitates quick installation while minimizing load on the roof truss structure.'
        : 'Bobot yang ringan memudahkan pemasangan serta mengurangi beban pada struktur rangka atap.',
      iconName: 'fabric 1.png'
    },
    {
      id: 'feat-3',
      title: isEn.value ? 'Precision & Clean Finish' : 'Presisi & Hasil Rapi',
      description: isEn.value
        ? 'Manufactured with modern technology for precise, neat results.'
        : 'Diproduksi dengan teknologi modern untuk hasil yang presisi, rapi',
      iconName: 'setting 1.png'
    },
    {
      id: 'feat-4',
      title: isEn.value ? 'Extreme Weather Resistance' : 'Tahan Cuaca Ekstrem',
      description: isEn.value
        ? 'Engineered to withstand scorching heat, torrential rain, and high humidity without degrading.'
        : 'Dirancang untuk menghadapi panas terik, hujan deras, dan kelembapan tinggi tanpa mengurangi kualitas dan daya tahannya.',
      iconName: 'weather-warning 1.png'
    },
    {
      id: 'feat-5',
      title: isEn.value ? 'Aesthetic Appearance' : 'Tampilan Estetik',
      description: isEn.value
        ? 'Adds an elegant touch to your building roofline.'
        : 'Menambah kesan elegan pada atap rumah Anda',
      iconName: 'star 1.png'
    },
    {
      id: 'feat-6',
      title: isEn.value ? 'Rust Resistant' : 'Tahan karat',
      description: isEn.value
        ? 'Protected by an aluminium-zinc coating that guards against corrosion.'
        : 'Dilengkapi dengan pelapis aluminium seng yang melindungi dari korosi.',
      iconName: 'benefit 1 [Vectorized].png'
    }
  ])

  // Types list
  const typesList = computed<RoofingTypeItem[]>(() => [
    {
      name: isEn.value ? 'Color Coated Round Ridge (0.90M)' : 'Nok Bulat Color Coated (0.90M)',
      code: 'NOK-BLT-CLR-90',
      lebarEfektif: '210 mm',
      tinggiGelombang: '90 mm',
      aplikasi: isEn.value
        ? '0.90-meter length — Glossy painted Zinium color selection for modern roofs and cozy homes.'
        : 'Panjang 0.90 Meter — Finishing cat mengkilap pilihan warna Zinium untuk atap modern dan hunian asri.'
    },
    {
      name: isEn.value ? 'Stone Granule / Rocky Round Ridge (0.90M)' : 'Nok Bulat Berpasir / Rocky (0.90M)',
      code: 'NOK-BLT-RCK-90',
      lebarEfektif: '210 mm',
      tinggiGelombang: '90 mm',
      aplikasi: isEn.value
        ? '0.90-meter length — Natural stone granule finish, ideal for Rocky tile roofs and noise dampening.'
        : 'Panjang 0.90 Meter — Finishing taburan pasir batu alam alami, serasi untuk atap Genteng Rocky dan peredam bising.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Kencana Classic Metal Tile' : 'Genteng Klasik Kencana',
      subtitle: isEn.value ? 'Lightweight Metal Tile (1/10 Weight of Concrete)' : 'Genteng Metal Ringan 1/10 Genteng Beton',
      image: '/assets/roofing-walling/genteng/genteng-klasik.png',
      badge: 'Classic Match',
      description: isEn.value
        ? 'Classic metal tile perfectly matched with curved Round Ridge caps.'
        : 'Genteng metal klasik yang sangat serasi dipadukan dengan Nok Bulat melengkung.',
      specs: [
        { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '800 mm' },
        { label: 'Material', value: 'Zinium AZ100' }
      ]
    },
    {
      name: isEn.value ? 'Kencana Rocky Metal Tile' : 'Genteng Rocky Kencana',
      subtitle: isEn.value ? 'Natural Stone Granule Coated Metal Tile' : 'Genteng Metal Taburan Pasir Batu Alam',
      image: '/assets/roofing-walling/genteng/genteng-rocky.png',
      badge: 'Rocky Match',
      description: isEn.value
        ? 'Natural stone granule coated metal tile suitable with Rocky variant Round Ridge caps.'
        : 'Genteng metal berpasir alami yang cocok menggunakan Nok Bulat varian Rocky.',
      specs: [
        { label: 'Finishing', value: isEn.value ? 'Natural Stone Granules' : 'Taburan Pasir Alami' },
        { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '800 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Special Screws with Watertight EPDM Washers' : 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description: isEn.value
        ? 'Fasteners for ridge caps on roof waves with heat-resistant elastic EPDM rubber washers.'
        : 'Baut pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '10-16 x 20 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ])

  // Step-by-step installation instructions
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure the apex junction of the roof or metal tiles is installed straight and tight.',
    'Position Nok Bulat precisely on the ridge line with the arch symmetrically centered over the roof junction.',
    'Provide an overlap distance between ridge caps of at least 100 mm in the direction of dominant winds.',
    'Install SDS screws with EPDM washers along both flange edges evenly without overtightening.',
    'Re-check the entire ridge line to ensure visual neatness and watertight joints.'
  ] : [
    'Pastikan pertemuan puncak bidang atap atau genteng metal terpasang lurus dan rapat.',
    'Posisikan Nok Bulat tepat di garis puncak dengan lengkungan berada simetris di tengah pertemuan atap.',
    'Berikan jarak overlap sambungan antar-nok minimal 100 mm searah dengan arah mata angin dominan.',
    'Pasang sekrup SDS ber-ring EPDM pada kedua sisi sayap nok secara teratur dan tidak terlalu kencang.',
    'Periksa kembali seluruh garis nok untuk memastikan kerapian visual dan sambungan yang kedap air.'
  ])

  const productData = computed(() => ({
    title: 'Nok Bulat',
    category: 'Roofing & Walling',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Accessories' : 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-bulat.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: isEn.value
      ? 'Nok Bulat Half-Round Ridge Cap, Aerodynamic & Elegant'
      : 'Nok Bulat Bubungan Puncak Setengah Lingkaran Aerodinamis & Elegan',
    introDescription: isEn.value
      ? 'Designed with a half-round curved profile to seal ridge and hip gaps, protecting the structure from wind-driven rain, dust, and pests.'
      : 'Dirancang dengan profil lengkung setengah lingkaran untuk menutup celah pada bubungan dan jurai luar, membantu melindungi bangunan dari tampias hujan, debu, dan hewan kecil.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-bulat.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-bulat.webp',
    technicalBannerText: isEn.value
      ? 'Seals gaps at the roof ridge, protecting the building from dust, rainwater, and pests.'
      : 'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-bulat.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Bulat.glb',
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
