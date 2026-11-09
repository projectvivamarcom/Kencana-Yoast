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
const selectedModelId = ref('celeste')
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
    { label: isEn.value ? 'Opening Dimensions' : 'Dimensi Rong', value: '900 × 2100 mm' },
    { label: isEn.value ? 'Door Dimensions' : 'Dimensi Pintu', value: '830 × 2050 mm' },
    { label: isEn.value ? 'Door Thickness' : 'Tebal Pintu', value: '35 × 0.55 mm' },
    { label: isEn.value ? 'Size' : 'Ukuran', value: 'Custom' },
  ])

  const productData = computed(() => ({
    title: isEn.value ? 'Interior Door' : 'Pintu Ruangan',
    parentCategory: isEn.value ? 'Doors' : 'Pintu',
    category: isEn.value ? 'Decorative' : 'Dekoratif',
    tagline: isEn.value
      ? 'Designed to complement various building concepts with strong lightweight steel material and a modern appearance. Presents a combination of function, durability, and aesthetics in every room.'
      : 'Dirancang untuk melengkapi berbagai konsep bangunan dengan material baja ringan yang kuat dan tampilan modern. Menghadirkan perpaduan fungsi, ketahanan, dan estetika dalam setiap ruang.',
    secondaryTagline: isEn.value
      ? 'Delivering a minimalist and stylish aesthetic for all types of spaces'
      : 'Memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan',
    heroBgImage: '/assets/pintu/pintuhero.png',
    technicalBannerBg: '/assets/pintu/ruangan-classic/Group-48096569-1-scaled.jpg',
    technicalBannerText: isEn.value
      ? 'Delivers a minimalist and stylish aesthetic for various types of rooms.'
      : 'Memberikan tampilan yang minimalis dan stylish untuk berbagai jenis ruangan.',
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
      id: 'celeste',
      name: 'Celeste',
      image: '/assets/pintu/ruangan-classic/R-Celeste.webp',
      category: 'modern',
      description: isEn.value
        ? 'Horizontal louvers paired with a vertical frosted glass strip accent on the side for an elegant masculine feel.'
        : 'Kombinasi panel louvers horizontal dengan strip aksen kaca buram vertikal di sisi samping, memberikan kesan maskulin dan elegan.'
    },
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
      id: 'tahan-lama',
      title: isEn.value
        ? 'Durable & Long-Lasting'
        : 'Tahan lama',
      image: '/assets/pintu/ruangan-classic/celeste-showcase-tahan-lama.webp',
      imageAlt: isEn.value ? 'Durable Interior Door' : 'Tahan lama Pintu Ruangan KENCANA',
      fit: 'cover'
    },
    {
      id: 'anti-rayap',
      title: isEn.value
        ? 'Termite Resistant'
        : 'Anti rayap',
      image: '/assets/pintu/ruangan-classic/celeste-showcase-anti-rayap.webp',
      imageAlt: isEn.value ? 'Termite Resistant Interior Door' : 'Anti rayap Pintu Ruangan KENCANA',
      fit: 'cover',
      position: 'object-top'
    },
    {
      id: 'desain-modern',
      title: isEn.value
        ? 'Modern Design'
        : 'Desain modern',
      image: '/assets/pintu/ruangan-classic/celeste-showcase-desain-modern.webp',
      imageAlt: isEn.value ? 'Modern Design Interior Door' : 'Desain modern Pintu Ruangan KENCANA',
      fit: 'cover'
    }
  ])
  const introShowcaseItems = introCards

  const features = computed(() => [
    {
      id: 'f1',
      icon: '/assets/img/icon/courage 1 [Vectorized].png',
      title: isEn.value ? 'Strong & Durable' : 'Kuat & tahan lama',
      description: isEn.value
        ? 'Made from high-grade lightweight steel (BjLAS G550) with tensile strength up to 550 MPa'
        : 'Terbuat dari baja ringan mutu tinggi (BjLAS G550) dengan kekuatan tarik hingga 550 MPa'
    },
    {
      id: 'f2',
      icon: '/assets/img/icon/bug_690870 1 [Vectorized].png',
      title: isEn.value ? 'Termite Resistant' : 'Anti rayap',
      description: isEn.value
        ? 'Free from termite infestation issues, far more durable than wood'
        : 'Bebas dari masalah serangan rayap, lebih awet dibandingkan kayu'
    },
    {
      id: 'f3',
      icon: '/assets/img/icon/width 1.png',
      title: isEn.value ? 'Custom Size' : 'Ukuran Custom',
      description: isEn.value
        ? 'Custom sizes can be made to meet specific architectural requirements'
        : 'Ukuran dapat disesuaikan menurut kebutuhan proyek dan arsitektur bangunan'
    },
    {
      id: 'f4',
      icon: '/assets/img/icon/house 1.png',
      title: isEn.value ? 'Minimalist & Modern Design' : 'Desain minimalis dan modern',
      description: isEn.value
        ? 'Can be finished in various colors and textures to match preferences'
        : 'Bisa difinishing dengan berbagai warna dan tekstur sesuai selera'
    },
    {
      id: 'f5',
      icon: '/assets/img/icon/practice 1.png',
      title: isEn.value ? 'More Practical & Faster Installation' : 'Pemasangan lebih praktis & cepat',
      description: isEn.value
        ? 'Lighter weight makes installation easier and faster'
        : 'Bobot yang lebih ringan memudahkan pemasangan'
    },
    {
      id: 'f6',
      icon: '/assets/img/icon/technical-support 1.png',
      title: isEn.value ? 'Low Maintenance' : 'Minim perawatan',
      description: isEn.value
        ? 'Simply clean periodically to keep it looking brand new'
        : 'Cukup dibersihkan secara berkala agar tetap terlihat seperti baru'
    },
    {
      id: 'f7',
      icon: '/assets/img/icon/paint 1.png',
      title: isEn.value ? 'No Painting Required' : 'Tidak perlu dicat',
      description: isEn.value ? 'Pre-finished colors do not require repainting' : 'Warna tahan lama tanpa perlu pengecatan ulang'
    },
    {
      id: 'f8',
      icon: '/assets/img/icon/benefit 1 [Vectorized].png',
      title: isEn.value ? 'Rust Resistant' : 'Tahan Karat',
      description: isEn.value
        ? 'Made from high quality materials'
        : 'Memakai bahan yang berkualitas'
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
