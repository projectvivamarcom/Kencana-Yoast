import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type {
  DoorModel,
  PintuColorSwatchItem,
  PintuCategoryItem,
  PintuAccessoryItem
} from '~/types/pintu'

const isTechnicalDrawingOpen = ref(false)
const activeNavSection = ref('Spesifikasi')
const selectedModelId = ref('calisto')
const activeSwatchId = ref<string | null>(null)

export function usePintuRuanganProduct() {
  const { locale } = useI18n()
  const isEn = computed(() => locale.value === 'en')

  const openTechnicalDrawing = (modelId?: string) => {
    if (modelId) selectedModelId.value = modelId
    isTechnicalDrawingOpen.value = true
  }

  const closeTechnicalDrawing = () => {
    isTechnicalDrawingOpen.value = false
  }

  const selectModel = (modelId: string) => {
    selectedModelId.value = modelId
  }

  const filterCategories = computed<PintuCategoryItem[]>(() => [
    { id: 'all', label: isEn.value ? 'All Models' : 'Semua Model' },
    { id: 'classic', label: isEn.value ? 'Solid Wood Grain' : 'Motif Kayu Solid' },
    { id: 'modern', label: isEn.value ? 'Contemporary Minimalist' : 'Minimalis Kontemporer' }
  ])

  const navSections = computed(() => [
    { id: 'Spesifikasi', label: isEn.value ? 'Specifications' : 'Spesifikasi' },
    { id: 'Fitur&Keunggulan', label: isEn.value ? 'Features & Advantages' : 'Fitur & Keunggulan' },
    { id: 'Tipe', label: isEn.value ? 'Types' : 'Tipe' }
  ])

  const keyMetrics = computed(() => [
    { label: isEn.value ? 'Width' : 'Lebar', value: '90 cm' },
    { label: isEn.value ? 'Height' : 'Tinggi', value: '210 cm' },
    { label: isEn.value ? 'Dimensions' : 'Dimensi', value: isEn.value ? 'Custom' : 'Custom' },
    { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.55 mm' },
  ])

  const productData = computed(() => ({
    title: isEn.value ? 'Room Door' : 'Pintu Ruangan',
    parentCategory: isEn.value ? 'Doors' : 'Pintu',
    category: isEn.value ? 'Decorative' : 'Dekoratif',
    tagline: isEn.value
      ? 'KENCANA Room Doors provide innovative lightweight steel solutions, strong, durable and suitable for various architectural designs.'
      : 'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan, kuat dan cocok untuk berbagai desain bangunan.',
    secondaryTagline: isEn.value
      ? 'Delivering a minimalist and stylish aesthetic for all types of spaces'
      : 'Memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan',
    heroBgImage: '/assets/img/produk/hero-banner.webp',
    technicalBannerBg: '/assets/pintu/ruangan-classic/Group-48096569-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'QUALITY FINISHING WITH PREMIUM MATERIALS'
      : 'FINISHING BERKUALITAS DENGAN MATERIAL TERBAIK',
    technicalDrawingImage: '/assets/pintu/spekpinturk.png',
    illustrationImage: '/assets/pintu/ruangan-classic/DSC8464-copy-5-1.png',
    featuresBanner: '/assets/pintu/ruangan-classic/fitur-keunggulan-detil-pintu-ruangan-17-scaled.png',
    typesBanner: '/assets/pintu/ruangan-classic/Group-48096571-1-scaled.png',
    accessoriesImage: '/assets/pintu/ruangan-classic/Group-48096474.png',
    installationVideoId: 'FpJ1VMfHloM',
    installationVideoUrl: 'https://www.youtube.com/watch?v=FpJ1VMfHloM',
    navSections: navSections.value
  }))

  const doorModels = computed<DoorModel[]>(() => [
    {
      id: 'sentinel',
      name: 'Sentinel',
      image: '/assets/pintu/ruangan-classic/R-Sentinel.webp',
      category: 'modern',
      description: isEn.value
        ? 'Dignified dark grey solid door with proportional frosted glass inlays for executive and private spaces.'
        : 'Pintu solid berwarna abu-abu gelap berwibawa dengan sisipan kaca buram proporsional untuk ruang privat dan eksekutif.'
    },
    {
      id: 'fuerte',
      name: 'Fuerte',
      image: '/assets/pintu/ruangan-classic/R-Fuerte.webp',
      category: 'classic',
      description: isEn.value
        ? 'Clean white door panel with full horizontal embossed grooves, offering crisp lines for modern minimalist interiors.'
        : 'Panel pintu putih bersih dengan tekstur relief horizontal penuh yang memberikan aksen garis tegas untuk interior minimalis modern.'
    },
    {
      id: 'esencia',
      name: 'Esencia',
      image: '/assets/pintu/ruangan-classic/R-Esencia.webp',
      category: 'modern',
      description: isEn.value
        ? 'Features upright stiles with symmetrical horizontal textured inlays, delivering luxurious warmth.'
        : 'Menampilkan bingkai tegak dengan isian panel bertekstur horizontal simetris, memberikan nuansa mewah nan hangat.'
    },
    {
      id: 'cova',
      name: 'Cova',
      image: '/assets/pintu/ruangan-classic/R-Cova.webp',
      category: 'classic',
      description: isEn.value
        ? 'Framed with slim minimalist steel profiles and full architectural glass, maximizing spaciousness and light.'
        : 'Pintu berbingkai profil baja tipis hitam minimalis dengan panel kaca arsitektural penuh, memaksimalkan pencahayaan antar ruangan.'
    },
    {
      id: 'celeste',
      name: 'Celeste',
      image: '/assets/pintu/ruangan-classic/R-Celeste.webp',
      category: 'modern',
      description: isEn.value
        ? 'Horizontal louvers paired with a vertical frosted glass strip accent on the side for an elegant masculine feel.'
        : 'Kombinasi panel louvers horizontal dengan strip aksen kaca buram vertikal di sisi samping, memberikan kesan maskulin dan elegan.'
    },
    {
      id: 'calisto',
      name: 'Calisto',
      image: '/assets/pintu/ruangan-classic/R-Calisto.webp',
      category: 'classic',
      description: isEn.value
        ? 'Luxurious interior door with a smooth natural wood grain finish, blending warmth with ZINIUM steel strength.'
        : 'Desain pintu interior mewah dengan permukaan rata bermotif serat kayu alami, memadukan kehangatan kayu dan kekuatan baja ZINIUM.'
    }
  ])

  const colorSwatches = computed<PintuColorSwatchItem[]>(() => [
    {
      id: 'oak',
      name: isEn.value ? 'Natural Oak Wood' : 'Kayu Oak Natural',
      icon: '/assets/pintu/ruangan-classic/Group-48096289-3.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-3-1.png'
    },
    {
      id: 'teak',
      name: isEn.value ? 'Classic Teak' : 'Jati Klasik',
      icon: '/assets/pintu/ruangan-classic/Group-48096290-1-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-2-2.png'
    },
    {
      id: 'walnut',
      name: isEn.value ? 'Luxury Walnut' : 'Walnut Mewah',
      icon: '/assets/pintu/ruangan-classic/Group-48096291-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-2-1.png'
    },
    {
      id: 'mahogany',
      name: isEn.value ? 'Elegant Mahogany' : 'Mahoni Elegan',
      icon: '/assets/pintu/ruangan-classic/Group-48096292-1-1.png',
      previewImage: '/assets/pintu/ruangan-classic/Mask-group-1-2.png'
    }
  ])

  const introCards = computed(() => [
    {
      id: 'perlindungan-maksimal',
      badge: isEn.value ? 'Maximum Protection' : 'Perlindungan Maksimal',
      title: isEn.value
        ? 'Lightweight Steel Strength Meets Natural Wood Aesthetics'
        : 'Kekuatan Baja Ringan Berpadu Estetika Kayu Alami',
      description: isEn.value
        ? 'KENCANA Room Doors use high tensile Zinc-Aluminium coated steel G550 compliant with SNI 4096:2007. Rigid, precise, 100% termite-proof, and guaranteed zero warping for life.'
        : 'Pintu Ruangan KENCANA menggunakan baja lapis Zinc-Aluminium berkekuatan tarik tinggi G550 berstandar SNI 4096:2007. Pintu kokoh, presisi, kebal rayap, dan tidak akan melengkung seumur hidup.',
      image: '/assets/pintu/ruangan-classic/intro-door-tall.webp',
      imageAlt: isEn.value ? 'KENCANA Room Door Structural Detail' : 'Detail Struktur Pintu Ruangan KENCANA'
    },
    {
      id: 'kuat-jangka-panjang',
      badge: isEn.value ? 'Long-Term Durability' : 'Kuat Jangka Panjang',
      title: isEn.value
        ? 'Precision Frame Joints & Long-Term Durability'
        : 'Presisi Sambungan Kusen & Ketahanan Jangka Panjang',
      description: isEn.value
        ? 'Industrial-standard fabrication ensures tightly fitted door leaves and frames, acoustic sound dampening, high impact resistance, and silent opening-closing swings.'
        : 'Fabrikasi berstandar industri memastikan daun pintu dan kusen terpasang rapat, kedap suara, tahan benturan harian, serta ayunan buka-tutup sangat senyap.',
      image: '/assets/pintu/ruangan-classic/intro-door-top.webp',
      imageAlt: isEn.value ? 'Room Door Frame Joint Detail' : 'Detail Sambungan Kusen Pintu Ruangan'
    },
    {
      id: 'tampilan-minimalist',
      badge: isEn.value ? 'Minimalist & Stylish Look' : 'Tampilan Minimalis & Stylish',
      title: isEn.value
        ? 'Scratch-Resistant Finish & Modern Ergonomic Design'
        : 'Finishing Tahan Gores & Desain Minimalis Stylish',
      description: isEn.value
        ? 'Modern decorative coating provides authentic scratch-resistant wood grain textures without ever needing varnish, paired with louver accents and ergonomic handles.'
        : 'Lapisan dekoratif modern menghadirkan tekstur serat kayu alami yang tahan gores dan tidak memerlukan pelitur seumur hidup, berpadu dengan aksen louver dan handle ergonomis.',
      image: '/assets/pintu/ruangan-classic/intro-door-handle.webp',
      imageAlt: isEn.value ? 'Room Door Handle and Louver Detail' : 'Detail Handle dan Jalusi Pintu Ruangan'
    }
  ])
  const introShowcaseItems = introCards

  const features = computed(() => [
    {
      id: 'f1',
      icon: '/assets/icons/7.png',
      title: isEn.value ? 'Anti Termite & Anti Rust' : 'Anti Rayap & Anti Karat',
      description: isEn.value
        ? 'Made from SNI-certified Zinc-Aluminium coated steel that is immune to termites and corrosion for a lifetime.'
        : 'Terbuat dari baja lapis Zinc-Aluminium berstandar SNI yang kebal terhadap rayap dan karat seumur hidup.'
    },
    {
      id: 'f2',
      icon: '/assets/icons/9.png',
      title: isEn.value ? 'Weather Resistant & Zero Expansion' : 'Tahan Cuaca & Bebas Muai',
      description: isEn.value
        ? 'Precise dimensions do not shrink or warp despite extreme room temperature changes.'
        : 'Dimensi presisi tidak menyusut atau melengkung meskipun suhu ruangan berubah ekstrem.'
    },
    {
      id: 'f3',
      icon: '/assets/icons/4.png',
      title: isEn.value ? 'Lightweight & Sturdy Structure' : 'Beban Ringan & Struktur Kokoh',
      description: isEn.value
        ? 'Optimal weight relieves stress on hinges and building walls while providing superior mechanical strength.'
        : 'Bobot optimal meringankan beban engsel dan dinding bangunan dengan kekuatan mekanis tinggi.'
    },
    {
      id: 'f4',
      icon: '/assets/icons/6.png',
      title: isEn.value ? 'Natural Wood Grain Finish' : 'Finishing Serat Kayu Natural',
      description: isEn.value
        ? 'Aesthetic appearance as beautiful as real wood with easy maintenance and no periodic repainting needed.'
        : 'Tampilan estetis seindah kayu asli dengan perawatan mudah tanpa perlu pengecatan ulang berkala.'
    }
  ])

  const accessoriesList = computed<PintuAccessoryItem[]>(() => [
    {
      name: isEn.value ? 'Precision Lightweight Steel Frame' : 'Kusen Baja Ringan Presisi',
      subtitle: isEn.value ? 'Precision Door Frame' : 'Rangka Pintu Presisi',
      image: '/assets/pintu/ruangan-classic/DSC8464-copy-5-1.png',
      description: isEn.value
        ? 'Specifically engineered to fit the door leaf for optimal acoustic damping and easy knock-down assembly.'
        : 'Didesain khusus pas dengan daun pintu untuk peredaman optimal dan kemudahan pemasangan knock-down.',
      specs: [
        { label: isEn.value ? 'Material' : 'Material', value: 'Baja Zinium G550' },
        { label: isEn.value ? 'Thickness' : 'Ketebalan', value: '0.60 – 0.70 mm' },
        { label: isEn.value ? 'System' : 'Sistem', value: isEn.value ? 'Precision Knock-Down' : 'Knock-Down Presisi' }
      ]
    },
    {
      name: isEn.value ? 'Handle & Lockset Security System' : 'Sistem Handle & Kunci Lockset',
      subtitle: isEn.value ? 'Rugged Security' : 'Keamanan Tangguh',
      image: '/assets/pintu/ruangan-classic/Group-48096474.png',
      description: isEn.value
        ? 'Compatible with standard residential and commercial stainless steel lock models.'
        : 'Kompatibel dengan beragam model kunci standar residensial maupun komersial berbahan stainless steel.',
      specs: [
        { label: isEn.value ? 'Material' : 'Bahan', value: 'Stainless Steel SUS 304' },
        { label: isEn.value ? 'Model' : 'Model', value: 'Lever Handle / Cylinder Lock' },
        { label: isEn.value ? 'Standard' : 'Standar', value: isEn.value ? 'Residential & Commercial' : 'Residensial & Komersial' }
      ]
    },
    {
      name: isEn.value ? 'Heavy-Duty Stainless Steel Hinges' : 'Engsel Heavy-Duty Stainless Steel',
      subtitle: isEn.value ? 'Smooth & Silent Movement' : 'Gerakan Halus & Senyap',
      image: '/assets/pintu/ruangan-classic/Group-48096474.png',
      description: isEn.value
        ? 'Guarantees smooth and silent opening-closing swings without friction for a lifetime.'
        : 'Menjamin ayunan buka-tutup halus dan senyap tanpa gesekan berlebih seumur hidup.',
      specs: [
        { label: isEn.value ? 'Material' : 'Bahan', value: 'Stainless Steel 304' },
        { label: isEn.value ? 'Bearings' : 'Bantalan', value: '4 Ball Bearing Heavy-Duty' },
        { label: isEn.value ? 'Capacity' : 'Kapasitas', value: isEn.value ? 'Load up to 60 kg' : 'Beban hingga 60 kg' }
      ]
    },
    {
      name: isEn.value ? 'EPDM Acoustic Rubber Seal' : 'Karet Peredam (Rubber Seal)',
      subtitle: isEn.value ? 'Sound & Dust Damping' : 'Peredam Suara & Debu',
      image: '/assets/pintu/ruangan-classic/Group-48096474.png',
      description: isEn.value
        ? 'Seals frame gaps to dampen acoustic impacts and prevent dust transfer between rooms.'
        : 'Menutup celah kusen untuk meredam benturan suara serta transmisi debu antar ruangan.',
      specs: [
        { label: isEn.value ? 'Material' : 'Material', value: 'EPDM High Elasticity' },
        { label: isEn.value ? 'Function' : 'Fungsi', value: isEn.value ? 'Sound & Dust Damping' : 'Meredam Suara & Debu' },
        { label: isEn.value ? 'Feature' : 'Karakteristik', value: isEn.value ? 'Elastic & Durable' : 'Elastis & Awet' }
      ]
    }
  ])

  const installationSteps = computed(() => isEn.value ? [
    'Measure and verify the squareness of the wall opening with a spirit level',
    'Assemble KENCANA knock-down steel frame and secure anchors into the wall',
    'Install heavy-duty stainless steel hinges onto the door leaf and frame',
    'Hang the door leaf and install lockset and rubber weatherstrip seals'
  ] : [
    'Ukur dan periksa kesikuan lubang dinding (opening) dengan waterpass',
    'Rakit kusen baja knock-down KENCANA dan pasang angkur ke dinding',
    'Pasang engsel heavy-duty stainless steel pada daun pintu dan kusen',
    'Gantung daun pintu dan pasang lockset serta rubber seal hingga kedap sempurna'
  ])

  return {
    filterCategories,
    navSections,
    keyMetrics,
    productData,
    doorModels,
    colorSwatches,
    introCards,
    introShowcaseItems,
    features,
    accessoriesList,
    installationSteps,
    isTechnicalDrawingOpen,
    activeNavSection,
    selectedModelId,
    activeSwatchId,
    selectModel,
    openTechnicalDrawing,
    closeTechnicalDrawing
  }
}
