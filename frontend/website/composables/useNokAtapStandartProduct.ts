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

export const useNokAtapStandartProduct = () => {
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
    { label: isEn.value ? 'Profile Width' : 'Lebar Profil', value: '350 mm' },
    { label: isEn.value ? 'Profile Height' : 'Tinggi Profil', value: '120 mm' },
    { label: isEn.value ? 'Length' : 'Panjang', value: '4 m' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.25 - 0.35 mm' }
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
      badge: 'Universal Apex Protection',
      title: isEn.value ? 'Flexible on Various Roof Pitches' : 'Fleksibel di berbagai sudut atap',
      description: isEn.value
        ? 'With a 350 mm wing span and 120 mm peak height, KENCANA Standard Ridge adapts to various roof slope angles (15° to 45°), providing versatile and watertight ridge closure.'
        : 'Dengan bentang sayap 350 mm dan tinggi puncak 120 mm, Nok Standar KENCANA dapat menyesuaikan berbagai sudut kemiringan atap (15° hingga 45°), memberikan penutupan bubungan yang kedap dan serbaguna.',
      image: '/assets/roofing-walling/aksesoris/nok-standart-showcase-card1.webp',
      imageAlt: isEn.value ? 'Kencana Triangular Standard Ridge 3D Angle' : 'Nok Standar Segitiga Kencana Sudut 3D',
      fit: 'cover'
    },
    {
      id: 'showcase-2',
      badge: 'Weather & Dust Barrier',
      title: isEn.value ? 'Protection Against Wind-Driven Rain' : 'Perlindungan dari tampias hujan',
      description: isEn.value
        ? 'Protects building attics and ceilings from heavy rain and wind seepage, while preventing pests and insects from nesting at the apex.'
        : 'Melindungi loteng dan plafon bangunan dari rembesan air hujan lebat disertai angin, sekaligus mencegah serangga dan hewan kecil bersarang di puncak atap.',
      image: '/assets/roofing-walling/aksesoris/nok-standart-showcase-card2.webp',
      imageAlt: isEn.value ? 'Kencana Standard Ridge Apex Slope Profile' : 'Profil Kemiringan Puncak Nok Standar Kencana',
      fit: 'cover'
    },
    {
      id: 'showcase-3',
      badge: 'Zinium Protection',
      title: isEn.value ? 'Tropical Weather Resistance' : 'Tahan cuaca tropis',
      description: isEn.value
        ? 'Zinium coating provides long-term protection against rust and acidic tropical rain corrosion across Indonesia.'
        : 'Lapisan Zinium memberikan perlindungan jangka panjang terhadap karat dan korosi asam hujan di wilayah tropis Indonesia.',
      image: '/assets/roofing-walling/aksesoris/nok-standart-showcase-card3.webp',
      imageAlt: isEn.value ? 'Zinium Surface Texture of Kencana Standard Ridge' : 'Tekstur Permukaan Zinium Nok Standar Kencana',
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
      name: isEn.value ? 'Standard Ridge 4M (0.25 – 0.35 mm Thickness)' : 'Nok Standar 4M (Tebal 0.25 – 0.35 mm)',
      code: 'NOK-STD-350-LGT',
      lebarEfektif: '350 mm',
      tinggiGelombang: '120 mm',
      aplikasi: isEn.value
        ? '4-meter length — Economical and ideal for canopies, carports, and residential homes.'
        : 'Panjang 4 Meter — Ekonomis dan ideal untuk kanopi, garasi, dan atap rumah tinggal.'
    },
    {
      name: isEn.value ? 'Standard Ridge 4M Heavy Duty (0.40 – 0.50 mm)' : 'Nok Standar 4M Heavy Duty (0.40 – 0.50 mm)',
      code: 'NOK-STD-350-HVY',
      lebarEfektif: '350 mm',
      tinggiGelombang: '120 mm',
      aplikasi: isEn.value
        ? '4-meter length — Extra thickness for industrial plants, warehousing, and wide-span facilities.'
        : 'Panjang 4 Meter — Ketebalan ekstra untuk pabrik industri, pergudangan, dan gedung bentang lebar.'
    }
  ])

  // Compatible accessories
  const accessories = computed<RoofingAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Kencana Ecospan Roof' : 'Atap Ecospan Kencana',
      subtitle: isEn.value ? 'Popular Industrial Corrugated Roof' : 'Atap Gelombang Industri Populer',
      image: '/assets/roofing-walling/atap/ecospan.png',
      badge: 'Ideal Match',
      description: isEn.value
        ? '1000 mm symmetrical corrugated roof profile commonly paired with Standard Ridge.'
        : 'Profil atap gelombang simetris 1000 mm yang umum dipadukan dengan Nok Standart.',
      specs: [
        { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '1000 mm' },
        { label: 'Material', value: 'Zinium AZ100' }
      ]
    },
    {
      name: isEn.value ? 'Kencana KR5 750 Roof' : 'Atap KR5 750 Kencana',
      subtitle: isEn.value ? 'Sturdy 5-Wave Roof' : 'Atap 5 Gelombang Kokoh',
      image: '/assets/roofing-walling/atap/kr5.png',
      badge: 'Popular Choice',
      description: isEn.value
        ? '5-wave roof with safety capillary grooves for high leak protection.'
        : 'Atap 5 gelombang dengan alur pengaman anti kebocoran tinggi.',
      specs: [
        { label: isEn.value ? 'Effective Width' : 'Lebar Efektif', value: '750 mm' },
        { label: isEn.value ? 'Wave Height' : 'Tinggi Gelombang', value: '25 mm' }
      ]
    },
    {
      name: 'Self Drilling Screw (SDS)',
      subtitle: isEn.value ? 'Special Screws with Watertight EPDM Washers' : 'Baut Khusus Ber-Ring EPDM Kedap Air',
      image: '/assets/roofing-walling/atap/ecoclip-drilling-screw-clean.png',
      badge: 'Weatherproof Seal',
      description: isEn.value
        ? 'Fasteners for ridge caps on roof waves with heat-resistant elastic EPDM rubber washers.'
        : 'Sekrup pengunci nok pada gelombang atap dengan washer karet EPDM elastis tahan panas.',
      specs: [
        { label: isEn.value ? 'Size' : 'Ukuran', value: '12-14 x 50 mm' },
        { label: 'Coating', value: 'Ruspert Anti-Corrosion' }
      ]
    }
  ])

  // Step-by-step installation instructions
  const installationSteps = computed<string[]>(() => isEn.value ? [
    'Ensure both roof slopes are installed neatly with an apex gap of not more than 150 mm.',
    'Place the Standard Ridge over the ridge line with the 350 mm wing span dividing both slopes evenly.',
    'Provide an overlap joint distance between ridge caps of at least 200 mm.',
    'Drive SDS screws with EPDM rubber washers into the roof wave crests on both ridge flanges.',
    'Ensure all screws are securely driven and EPDM washers seal flat without denting the ridge sheet.'
  ] : [
    'Pastikan kedua lereng atap terpasang rapi dengan celah di puncak tidak melebihi 150 mm.',
    'Letakkan Nok Standart di atas garis puncak atap dengan bentang sayap 350 mm membagi dua lereng secara seimbang.',
    'Berikan jarak overlap sambungan antar-nok minimal 200 mm.',
    'Pasang sekrup SDS ber-ring karet EPDM pada puncak gelombang atap di kedua sayap nok.',
    'Pastikan seluruh sekrup terpasang rapat dan segel washer EPDM menempel rata tanpa merusak plat nok.']
  )

  const productData = computed(() => ({
    title: 'Nok Atap Standart',
    category: isEn.value ? 'Roof Structural' : 'Struktural Atap',
    parentCategory: isEn.value ? 'Structural' : 'Struktural',
    parentCategoryUrl: '/produk-struktural-2',
    subCategory: isEn.value ? 'Accessories' : 'Aksesoris',
    subCategoryUrl: '/sub-produk-roofing-wailling-aksesoris',
    heroBgImage: '/assets/roofing-walling/aksesoris/hero/hero-nok-standart.webp',
    introBadge: 'KENCANA Roof Accessory System',
    introHeading: isEn.value
      ? 'Universal Triangular Standard Ridge Cap, Reliable & Watertight Roof Apex Protection'
      : 'Nok Standar Segitiga Universal Penutup Puncak Atap Andal & Kedap Air',
    introDescription: isEn.value
      ? 'Designed to seal gaps at the roof apex, protecting building interiors from rainwater, dust, and pests.'
      : 'Dirancang untuk menutup celah di puncak atap, membantu melindungi bagian dalam bangunan dari air hujan, debu, dan hewan kecil.',
    sideImage: '/assets/roofing-walling/aksesoris/nok-standar-segitiga.png',
    technicalBannerBg: '/assets/roofing-walling/aksesoris/banner-nok-standart.webp',
    technicalBannerText: isEn.value
      ? 'Seals gaps at the roof ridge, protecting the building from dust, rainwater, and pests.'
      : 'Menutup celah di puncak atap, melindungi bangunan dari debu, air hujan, dan hewan kecil.',
    technicalDrawingImage: '/assets/roofing-walling/aksesoris/spek-nok-standar.png',
    model3dUrl: '/assets/roofing-walling/aksesoris/Nok-Standart.glb',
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
